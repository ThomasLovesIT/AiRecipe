// ─────────────────────────────────────────────────────────────────────────────
// IMPORTS
// ─────────────────────────────────────────────────────────────────────────────

// GoogleGenAI is the official Gemini SDK — we use it to send prompts and
// receive streamed responses from the Gemini model
import { GoogleGenAI } from '@google/genai';

// Our Mongoose model — used when saving/reading recipes from MongoDB
import Recipe from '../models/Recipe.js';

// Cloudinary SDK instance (pre-configured in config/cloudinary.js)
// Used here only for deleting old photos when a recipe is removed
import cloudinary from '../config/cloudinary.js';

// Prompt builder functions from our utility file:
// - SYSTEM_PROMPT    → the standing instructions we always give Gemini
// - buildRecipePrompt      → builds the user message for fresh generation
// - buildTweakPrompt       → builds the user message for recipe modification
// - buildImageAnalysisPrompt → builds the prompt to identify ingredients from a photo
import {
  SYSTEM_PROMPT,
  buildRecipePrompt,
  buildTweakPrompt,
  buildImageAnalysisPrompt,
} from '../utils/aiPrompt.js';

// streamToClient  → pipes the Gemini stream to the frontend via SSE
// parseRecipeJSON → cleans and parses the final accumulated text into a JS object
import { streamToClient, parseRecipeJSON } from '../utils/streamHandler.js';

// ─────────────────────────────────────────────────────────────────────────────
// GEMINI CLIENT SETUP
// ─────────────────────────────────────────────────────────────────────────────

// Initialize the Gemini client once at the top of the file.
// The API key is pulled from .env — never hardcode it here.
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// The model we're using. 'gemini-2.0-flash' is fast and cheap — good for
// streaming recipe generation. Swap to 'gemini-1.5-pro' if you need higher quality.
const MODEL = 'gemini-2.5-flash';

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/recipes/generate
// ─────────────────────────────────────────────────────────────────────────────
// What it does:
//   Receives the user's ingredients + constraints from the frontend,
//   sends them to Gemini, and STREAMS the recipe JSON back to the client
//   chunk by chunk using SSE (Server-Sent Events).
//
// Important: Nothing is saved to MongoDB here.
// The recipe only gets saved if the user later clicks "Save to Cookbook".
// ─────────────────────────────────────────────────────────────────────────────
export const generateRecipe = async (req, res, next) => {
  try {
    // --- Step 1: Extract data from the request body ---
    // These values come from the GeneratorForm on the frontend.
    // We set sensible defaults in case any field is missing.
    const {
      ingredients = [],        // e.g. ["chicken", "rice", "garlic"]
      cookingMethod = 'any',   // e.g. "air_fryer" | "microwave" | "stovetop" etc.
      calorieLimit = 600,      // e.g. 500 — the max calories per serving
      cookingTimeMinutes = 30, // e.g. 20 — the max time the user has to cook
      imageUrl = null,         // base64 string if user uploaded a fridge photo, otherwise null

      // ── Dish request fields (from the "Specific dish" collapsible + checklist modal) ──
      // dishRequest       — the specific dish the user wants e.g. "lava cake"
      // missingIngredients — items they confirmed they DON'T have from the checklist
      // hasMissingRequired — true if any KEY ingredients are missing
      dishRequest = null,
      missingIngredients = [],
      hasMissingRequired = false,
    } = req.body;

    // --- Step 2: Handle fridge/pantry photo (optional) ---
    // If the user snapped a photo of their fridge instead of typing ingredients,
    // we first ask Gemini Vision to LOOK at the image and identify what's in it.
    // The result is a plain text list like "chicken breast, eggs, milk, broccoli"
    // which we then pass into the recipe prompt as the ingredient source.
    let imageDescription = null;

    if (imageUrl) {
      // This is a separate, non-streaming call just to analyze the image.
      // We use generateContent (not stream) because it's a short response.
      const imageRes = await ai.models.generateContent({
        model: MODEL,
        contents: [{
          parts: [
            // Tell Gemini what we want it to do with the image
            { text: buildImageAnalysisPrompt() },
            // The actual image data as base64 inline
            { inlineData: { mimeType: 'image/jpeg', data: imageUrl } },
          ],
        }],
      });
      // imageRes.text will be something like: "chicken breast, eggs, cheddar, broccoli"
      imageDescription = imageRes.text;
    }

    // --- Step 3: Build the user prompt ---
    // buildRecipePrompt() assembles a clear instruction message for Gemini.
    // It includes the ingredients (typed or from photo), cooking method,
    // calorie limit, and time constraint in a structured way.
    const userPrompt = buildRecipePrompt({
      ingredients,
      cookingMethod,
      calorieLimit,
      cookingTimeMinutes,
      imageDescription,       // null if no photo was uploaded
      dishRequest,            // null if user didn't type a specific dish
      missingIngredients,     // empty array if no checklist was shown
      hasMissingRequired,     // false if all key ingredients are present
    });

    // --- Step 4: Call Gemini with streaming enabled ---
    // generateContentStream() returns an async iterable — meaning Gemini
    // sends back the response in small pieces (chunks) as it generates it,
    // rather than waiting until the full response is ready.
    // This is what makes the "Chef AI is cooking..." animation possible.
    const stream = await ai.models.generateContentStream({
      model: MODEL,

      // The user prompt we built above
      contents: [{ parts: [{ text: userPrompt }] }],

      // The system prompt sets Gemini's "personality" and output rules.
      // It tells Gemini to ALWAYS return strict JSON, follow cooking method rules, etc.
      systemInstruction: SYSTEM_PROMPT,

      generationConfig: {
        // Force Gemini to return JSON — reduces chance of extra prose
        responseMimeType: 'application/json',

        // temperature controls creativity:
        // 0.0 = very predictable/safe, 1.0 = very creative/random
        // 0.7 is a good balance for recipes
        temperature: 0.7,

        // Max tokens = max length of the response
        // 1500 is enough for a full recipe with instructions + macros
        maxOutputTokens: 1500,
      },
    });

    // --- Step 5: Stream the response to the frontend ---
    // streamToClient() loops through each chunk Gemini sends,
    // forwards each one to the browser as an SSE event (data: {...}\n\n),
    // then sends a final { done: true } event when finished.
    // The frontend listens for these events and updates the UI in real time.
    await streamToClient(stream, res);

  } catch (err) {
    // Pass any error to Express's global error handler (middleware/errorHandler.js)
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/recipes/tweak
// ─────────────────────────────────────────────────────────────────────────────
// What it does:
//   The user has already seen a generated recipe and wants to modify it
//   via the TweakChat UI. They send a message like "I don't have cumin"
//   or "make it spicier".
//
//   We send Gemini the FULL current recipe + the conversation history +
//   the new message, and Gemini returns a COMPLETE updated recipe JSON.
//
//   The response is streamed back the same way as generateRecipe.
//   The updated recipe replaces the current one on screen.
// ─────────────────────────────────────────────────────────────────────────────
export const tweakRecipe = async (req, res, next) => {
  try {
    // --- Step 1: Extract data from the request body ---
    const {
      // The full recipe object currently shown on screen.
      // We need this so Gemini knows WHAT it's modifying.
      currentRecipe,

      // The full back-and-forth conversation so far.
      // e.g. [
      //   { role: 'user',      content: "make it spicier" },
      //   { role: 'assistant', content: "Added chili flakes and increased cayenne" },
      //   { role: 'user',      content: "I don't have cumin" }
      // ]
      // Sending the history means Gemini remembers previous changes
      // and doesn't undo them when making a new one.
      chatHistory = [],

      // The latest message the user just typed
      userMessage,
    } = req.body;

    // --- Step 2: Validate required fields ---
    // We can't tweak without knowing WHAT to tweak (currentRecipe)
    // and WHAT the user wants changed (userMessage)
    if (!currentRecipe || !userMessage) {
      res.status(400);
      return next(new Error('currentRecipe and userMessage are required'));
    }

    // --- Step 3: Build the tweak prompt ---
    // buildTweakPrompt() creates a detailed instruction for Gemini that includes:
    // - The full current recipe as JSON context
    // - The previous conversation history (so changes stack correctly)
    // - The user's latest request
    // It also instructs Gemini to return the COMPLETE updated recipe,
    // not just the changed parts — so the frontend can simply replace the old recipe.
    const tweakPrompt = buildTweakPrompt({ currentRecipe, chatHistory, userMessage });

    // --- Step 4: Call Gemini with streaming (same as generate) ---
    const stream = await ai.models.generateContentStream({
      model: MODEL,
      contents: [{ parts: [{ text: tweakPrompt }] }],
      systemInstruction: SYSTEM_PROMPT,
      generationConfig: {
        responseMimeType: 'application/json',

        // Lower temperature than generate (0.5 vs 0.7) because we want
        // Gemini to make PRECISE targeted changes, not get too creative
        // and accidentally change things the user didn't ask about.
        temperature: 0.5,

        maxOutputTokens: 1500,
      },
    });

    // --- Step 5: Stream updated recipe back to frontend ---
    // Same process as generateRecipe — the frontend replaces the current
    // recipe card with the streamed result when done: true is received.
    await streamToClient(stream, res);

  } catch (err) {
    next(err);
  }
};

// ── POST /api/recipes ─────────────────────────────────────────────────────────
export const saveRecipe = async (req, res, next) => {
  try {
    const {
      title, description, ingredients, instructions, tools,
      macros, substitutions, cookingMethod, cookingTimeMinutes,
      calorieLimit, inputIngredients, inputImage, servings, tags,
      tweakHistory, // array of tweak messages stored optionally
    } = req.body;

    const recipe = await Recipe.create({
      userId: req.user._id,
      title, description, ingredients, instructions, tools,
      macros, substitutions, cookingMethod, cookingTimeMinutes,
      calorieLimit, inputIngredients, inputImage, servings, tags,
      tweakHistory,
    });

    res.status(201).json({ recipe });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/recipes ──────────────────────────────────────────────────────────
export const getRecipes = async (req, res, next) => {
  try {
    const { method, favorite, page = 1, limit = 20 } = req.query;

    const filter = { userId: req.user._id };
    if (method) filter.cookingMethod = method;
    if (favorite === 'true') filter.isFavorite = true;

    const skip = (Number(page) - 1) * Number(limit);
    const [recipes, total] = await Promise.all([
      Recipe.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Recipe.countDocuments(filter),
    ]);

    res.json({ recipes, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/recipes/:id ──────────────────────────────────────────────────────
export const getRecipeById = async (req, res, next) => {
  try {
    const recipe = await Recipe.findOne({ _id: req.params.id, userId: req.user._id });
    if (!recipe) { res.status(404); return next(new Error('Recipe not found')); }
    res.json({ recipe });
  } catch (err) {
    next(err);
  }
};

// ── DELETE /api/recipes/:id ───────────────────────────────────────────────────
export const deleteRecipe = async (req, res, next) => {
  try {
    const recipe = await Recipe.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!recipe) { res.status(404); return next(new Error('Recipe not found')); }

    if (recipe.resultImage?.publicId) {
      await cloudinary.uploader.destroy(recipe.resultImage.publicId).catch(() => {});
    }

    res.json({ message: 'Recipe deleted' });
  } catch (err) {
    next(err);
  }
};

// ── PATCH /api/recipes/:id/favorite ──────────────────────────────────────────
export const toggleFavorite = async (req, res, next) => {
  try {
    const recipe = await Recipe.findOne({ _id: req.params.id, userId: req.user._id });
    if (!recipe) { res.status(404); return next(new Error('Recipe not found')); }
    recipe.isFavorite = !recipe.isFavorite;
    await recipe.save();
    res.json({ isFavorite: recipe.isFavorite });
  } catch (err) {
    next(err);
  }
};

// ── PATCH /api/recipes/:id/result-photo ──────────────────────────────────────
export const uploadResultPhoto = async (req, res, next) => {
  try {
    if (!req.file) { res.status(400); return next(new Error('No photo uploaded')); }

    const recipe = await Recipe.findOne({ _id: req.params.id, userId: req.user._id });
    if (!recipe) { res.status(404); return next(new Error('Recipe not found')); }

    if (recipe.resultImage?.publicId) {
      await cloudinary.uploader.destroy(recipe.resultImage.publicId).catch(() => {});
    }

    recipe.resultImage = {
      url: req.file.path,
      publicId: req.file.filename,
      uploadedAt: new Date(),
    };

    await recipe.save();
    res.json({ resultImage: recipe.resultImage });
  } catch (err) {
    next(err);
  }
};