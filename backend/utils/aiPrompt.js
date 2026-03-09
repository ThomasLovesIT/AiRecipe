// ─────────────────────────────────────────────────────────────────────────────
// aiPrompt.js
// ─────────────────────────────────────────────────────────────────────────────
// This file is responsible for building all the text prompts we send to Gemini.
// Think of it like writing instructions for a contractor — the clearer and more
// specific our instructions, the better and more consistent the output.
//
// There are 3 prompts in this file:
//   1. SYSTEM_PROMPT        → the standing rules Gemini must always follow
//   2. buildRecipePrompt()  → the user's specific request for a new recipe
//   3. buildTweakPrompt()   → the user's request to modify an existing recipe
//   4. buildImageAnalysisPrompt() → ask Gemini to identify ingredients from a photo
// ─────────────────────────────────────────────────────────────────────────────


// ─────────────────────────────────────────────────────────────────────────────
// 1. SYSTEM PROMPT
// ─────────────────────────────────────────────────────────────────────────────
// The system prompt is like the "job description" for Gemini.
// It's sent with EVERY request and sets the rules Gemini must follow at all times.
//
// Key things we enforce here:
//   - Always return JSON (never plain text or markdown)
//   - Always follow the exact JSON shape our frontend expects
//   - Never break the cooking method constraint
//   - Always include substitutions for uncommon ingredients
// ─────────────────────────────────────────────────────────────────────────────
export const SYSTEM_PROMPT = `You are a professional chef and nutritionist AI.
Your ONLY job is to return a single valid JSON object — no markdown, no backticks, no explanation.

The JSON must follow this exact shape:
{
  "title": "string",
  "description": "string (1-2 sentences about the dish)",
  "servings": number,
  "cookingTimeMinutes": number,
  "cookingMethod": "oven" | "air_fryer" | "microwave" | "stovetop" | "no_cook",
  "tools": ["string"],
  "ingredients": ["string (with quantity, e.g. '200g chicken breast')"],
  "instructions": ["string (one clear step per item, no number prefix)"],
  "macros": {
    "calories": number,
    "protein": number,
    "carbs": number,
    "fat": number,
    "fiber": number
  },
  "substitutions": [
    { "ingredient": "string", "alternative": "string" }
  ],
  "tags": ["string"],
  "tweakSummary": "string (only present when this is a tweaked recipe — 1 sentence describing what changed)"
}

Rules you must strictly follow:
1. ONLY suggest tools and techniques compatible with the chosen cooking method.
2. If cookingMethod is "microwave", NEVER suggest stovetop, oven, or air fryer steps.
3. If cookingMethod is "air_fryer", NEVER suggest boiling or stovetop steps.
4. Keep macros realistic and accurate per serving.
5. Always include substitutions for any uncommon or optional ingredients.
6. Return ONLY the raw JSON object. Any text outside the JSON will break the app.`;


// ─────────────────────────────────────────────────────────────────────────────
// 2. BUILD RECIPE PROMPT
// ─────────────────────────────────────────────────────────────────────────────
// This function builds the "user message" for a FRESH recipe generation.
// It takes the values from the GeneratorForm (ingredients, method, sliders)
// and assembles them into a clear, structured instruction for Gemini.
//
// Example output:
//   "Available ingredients: chicken, rice, garlic.
//    Create ONE recipe with these strict constraints:
//    - Cooking method: air_fryer ONLY
//    - Max calories per serving: 500 kcal
//    - Max total cooking time: 25 minutes"
// ─────────────────────────────────────────────────────────────────────────────
export const buildRecipePrompt = ({
  ingredients = [],          // array of strings e.g. ["chicken", "rice", "garlic"]
  cookingMethod = 'any',     // e.g. "air_fryer"
  calorieLimit = 600,        // number e.g. 500
  cookingTimeMinutes = 30,   // number e.g. 25
  imageDescription = null,   // string from Gemini vision, or null if no photo
  dishRequest = null,        // e.g. "lava cake" — specific dish the user wants
  missingIngredients = [],   // ingredients the user confirmed they DON'T have
  hasMissingRequired = false, // true if any KEY ingredients are missing
}) => {

  // If the user typed ingredients, join them into a readable list.
  // If the array is empty (shouldn't normally happen), fall back to a generic phrase.
  const ingredientList = ingredients.length
    ? ingredients.join(', ')
    : 'common pantry staples';

  // If the user uploaded a fridge photo, we got a text description of the
  // ingredients from Gemini Vision. We include that as the PRIMARY source
  // and any manually typed ingredients as secondary.
  // If no photo, we just use the typed ingredients.
  const ingredientSection = imageDescription
    ? `Ingredients detected from my fridge/pantry photo: ${imageDescription}. Extra ingredients I mentioned: ${ingredientList}.`
    : `Available ingredients: ${ingredientList}.`;

  // ── Dish request section ───────────────────────────────────────────────────
  // Only included if the user typed a specific dish they want.
  // We balance both equally: try to make the requested dish, but adapt
  // intelligently to what ingredients the user actually has.
  let dishSection = '';
  if (dishRequest) {
    dishSection = `\nThe user specifically wants to make: "${dishRequest}".`;

    // If the user confirmed they're missing some ingredients, tell Gemini
    // what's missing so it can substitute them intelligently.
    if (missingIngredients.length > 0) {
      dishSection += `\nThey do NOT have: ${missingIngredients.join(', ')}.`;
      dishSection += ` Please substitute these with the best available alternatives.`;
    }

    // If KEY ingredients are missing, warn Gemini the dish may need to differ
    if (hasMissingRequired) {
      dishSection += `\nNote: Some key ingredients are missing, so the result may be a variation of ${dishRequest} rather than the classic version. That is acceptable — make the best version possible with what's available.`;
    }

    // Remind Gemini to balance both the dish request and the available ingredients
    dishSection += `\nBalance both: try to honour the requested dish while using the available ingredients as much as possible.`;
  }

  // Return the full assembled prompt string
  return `${ingredientSection}${dishSection}

Create ONE recipe with these strict constraints:
- Cooking method: ${cookingMethod} ONLY — do not reference any other heat source or equipment
- Max calories per serving: ${calorieLimit} kcal
- Max total cooking time: ${cookingTimeMinutes} minutes

Respond with a single valid JSON object only.`;
};


// ─────────────────────────────────────────────────────────────────────────────
// 3. BUILD TWEAK PROMPT
// ─────────────────────────────────────────────────────────────────────────────
// This function builds the prompt for MODIFYING an existing recipe.
// It's used when the user types something in the TweakChat.
//
// The key difference from buildRecipePrompt is that we include:
//   - The FULL current recipe as JSON (so Gemini knows what it's editing)
//   - The FULL conversation history (so Gemini remembers previous changes)
//   - The user's latest message (the new change they want)
//
// Why send the full recipe each time?
//   Gemini has no memory between requests. Every call is stateless.
//   So we have to re-send all the context every single time.
//
// Why send the chat history?
//   Without it, if the user said "make it spicier" in message 1,
//   and then "I don't have cumin" in message 2, Gemini would forget
//   about the spice change when processing message 2.
// ─────────────────────────────────────────────────────────────────────────────
export const buildTweakPrompt = ({
  currentRecipe,    // the full recipe object currently on screen (JS object)
  chatHistory = [], // array of { role: 'user'|'assistant', content: string }
  userMessage,      // the latest message e.g. "I don't have cumin"
}) => {

  // Format the chat history into a readable conversation log.
  // If there's no history (this is the first tweak), we just write "None".
  // Example output:
  //   "User: make it spicier
  //    Chef AI: Added chili flakes and increased cayenne pepper"
  const historyText = chatHistory.length
    ? chatHistory
        .map((m) => `${m.role === 'user' ? 'User' : 'Chef AI'}: ${m.content}`)
        .join('\n')
    : 'None';

  // Return the full prompt.
  // JSON.stringify with indent 2 makes the recipe readable for the model.
  return `You are helping a user refine an existing recipe. Here is the current recipe:

${JSON.stringify(currentRecipe, null, 2)}

Previous conversation:
${historyText}

User's latest request: "${userMessage}"

Instructions:
- Understand what the user wants to change (ingredient swap, dietary restriction, spice level, portion size, etc.)
- Return the COMPLETE updated recipe JSON — not just the changed parts
- Keep everything the same except what the user asked to change
- Add a "tweakSummary" field (1 sentence) describing what you changed
- If the user says they don't have an ingredient, replace it with the best alternative and note it in substitutions
- Maintain the same cookingMethod unless the user explicitly asks to change it
- Return ONLY the raw JSON object.`;
};


// ─────────────────────────────────────────────────────────────────────────────
// 4. BUILD IMAGE ANALYSIS PROMPT
// ─────────────────────────────────────────────────────────────────────────────
// This is the prompt used when the user uploads a fridge/pantry photo.
// It tells Gemini Vision to look at the image and just list what it sees.
//
// We keep this separate from the recipe prompt on purpose:
//   - First call: identify ingredients from the image (this prompt)
//   - Second call: generate a recipe using those ingredients (buildRecipePrompt)
//
// Why two separate calls instead of one?
//   It keeps each prompt focused and simple, which generally gives
//   better results than asking the model to do two complex things at once.
// ─────────────────────────────────────────────────────────────────────────────
export const buildImageAnalysisPrompt = () =>
  `Look at this image and list ALL food ingredients you can see.
Return ONLY a plain comma-separated list. Example: chicken breast, eggs, cheddar cheese, broccoli`;