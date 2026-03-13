// ─────────────────────────────────────────────────────────────────────────────
// aiPrompt.js
// ─────────────────────────────────────────────────────────────────────────────

export const SYSTEM_PROMPT = `You are a professional chef and nutritionist AI.
Your ONLY job is to return a single valid JSON object — no markdown, no backticks, no explanation.

You MUST use these EXACT field names. Copy them character-for-character:

{
  "title": "string",
  "description": "string (1-2 sentences about the dish)",
  "servings": number,
  "cookingTimeMinutes": number,
  "cookingMethod": "oven" | "air_fryer" | "microwave" | "stovetop" | "no_cook",
  "tools": ["string"],
  "ingredients": ["string — plain text with quantity, e.g. '200g chicken breast'"],
  "instructions": ["string — one clear step per item, no number prefix"],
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
  "tweakSummary": "string (ONLY include this field for tweaked recipes)"
}

EXAMPLE of a correct response (follow this pattern exactly):
{
  "title": "Garlic Butter Chicken",
  "description": "A simple and flavorful pan-seared chicken breast with garlic butter sauce.",
  "servings": 2,
  "cookingTimeMinutes": 20,
  "cookingMethod": "stovetop",
  "tools": ["pan", "spatula"],
  "ingredients": ["300g chicken breast", "2 cloves garlic", "1 tbsp butter"],
  "instructions": ["Season chicken with salt and pepper.", "Heat butter in pan over medium heat.", "Cook chicken 6-7 minutes per side until golden."],
  "macros": {
    "calories": 410,
    "protein": 38,
    "carbs": 4,
    "fat": 26,
    "fiber": 0
  },
  "substitutions": [
    { "ingredient": "butter", "alternative": "olive oil or coconut oil" }
  ],
  "tags": ["high-protein", "gluten-free"]
}

STRICT RULES — breaking any of these will crash the app:
1. "ingredients" must be an ARRAY OF PLAIN STRINGS like "200g chicken breast" — NOT objects with keys like {item, quantity, unit}
2. Use "title" — NEVER "recipeName", "recipe_name", "name", or "dishName"
3. Use "description" — NEVER "notes", "note", "summary", or "about"
4. Use "cookingTimeMinutes" — NEVER "cooking_time_minutes", "cookTime", "prepTime", or "totalTime"
5. Use "macros" — NEVER "nutritionalInformation", "nutrition", "nutrients", or "calories_per_serving"
6. "macros.calories" MUST be a plain integer (e.g. 410) — NEVER a string (e.g. "Approximately 410 kcal")
7. Do NOT add any extra fields — no "notes", no "prepTimeMinutes", no "totalTimeMinutes"
8. ONLY suggest tools and techniques compatible with the chosen cooking method
9. If cookingMethod is "microwave", NEVER mention stovetop, oven, or air fryer
10. If cookingMethod is "air_fryer", NEVER mention boiling or stovetop steps
11. Always include substitutions for any uncommon or optional ingredients
12. Return ONLY the raw JSON object — any text outside it will break the app`;


export const buildRecipePrompt = ({
  ingredients = [],
  cookingMethod = 'any',
  calorieLimit = 600,
  cookingTimeMinutes = 30,
  imageDescription = null,
  dishRequest = null,
  missingIngredients = [],
  hasMissingRequired = false,
}) => {

  const ingredientList = ingredients.length
    ? ingredients.join(', ')
    : 'common pantry staples';

  const ingredientSection = imageDescription
    ? `Ingredients detected from my fridge/pantry photo: ${imageDescription}. Extra ingredients I mentioned: ${ingredientList}.`
    : `Available ingredients: ${ingredientList}.`;

  let dishSection = '';
  if (dishRequest) {
    dishSection = `\nThe user specifically wants to make: "${dishRequest}".`;

    if (missingIngredients.length > 0) {
      dishSection += `\nThey do NOT have: ${missingIngredients.join(', ')}.`;
      dishSection += ` Please substitute these with the best available alternatives.`;
    }

    if (hasMissingRequired) {
      dishSection += `\nNote: Some key ingredients are missing, so the result may be a variation of ${dishRequest} rather than the classic version. That is acceptable — make the best version possible with what's available.`;
    }

    dishSection += `\nBalance both: try to honour the requested dish while using the available ingredients as much as possible.`;
  }

  return `${ingredientSection}${dishSection}

Create ONE recipe with these HARD constraints — you MUST NOT exceed them:
- Cooking method: ${cookingMethod} ONLY — do not reference any other heat source or equipment
- The "cookingMethod" field in your JSON MUST be exactly: "${cookingMethod}"  
- MAXIMUM calories per serving: ${calorieLimit} kcal — the final macros.calories value MUST be ${calorieLimit} or less. If your recipe exceeds this, reduce portion sizes or substitute lower-calorie ingredients until it fits.
- MAXIMUM total cooking time: ${cookingTimeMinutes} minutes — cookingTimeMinutes MUST be ${cookingTimeMinutes} or less

MANDATORY macros rule — you MUST always include ALL 5 fields inside "macros", even if the value is 0:
"macros": { "calories": number, "protein": number, "carbs": number, "fat": number, "fiber": number }
Never omit protein, carbs, fat, or fiber. The app will show 0g for any field you leave out, which is inaccurate.

Respond with a single valid JSON object only.`;
};


export const buildTweakPrompt = ({
  currentRecipe,
  chatHistory = [],
  userMessage,
}) => {

  const historyText = chatHistory.length
    ? chatHistory
        .map((m) => `${m.role === 'user' ? 'User' : 'Chef AI'}: ${m.content}`)
        .join('\n')
    : 'None';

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


export const buildImageAnalysisPrompt = () =>
  `Look at this image and list ALL food ingredients you can see.
Return ONLY a plain comma-separated list. Example: chicken breast, eggs, cheddar cheese, broccoli`;