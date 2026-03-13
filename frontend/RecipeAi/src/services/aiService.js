import { BASE_URL } from './apiPath';

// ─────────────────────────────────────────────────────────────────────────────
// normalizeRecipe()
// ─────────────────────────────────────────────────────────────────────────────
const normalizeRecipe = (raw) => {
  const title =
    raw.title || raw.recipeName || raw.recipe_name || raw.name || raw.dishName || 'Untitled Recipe';

  const description =
    raw.description ||
    raw.summary ||
    raw.shortDescription ||
    raw.about ||
    (Array.isArray(raw.notes) ? raw.notes[0] : raw.notes) ||
    '';

  const cookingTimeMinutes =
    raw.cookingTimeMinutes ||
    raw.cooking_time_minutes ||
    raw.cookTime ||
    raw.totalTimeMinutes ||
    raw.total_time_minutes ||
    raw.prepTimeMinutes ||
    0;

  // If Gemini omits cookingMethod entirely, fall back to 'any'
  const cookingMethod =
    raw.cookingMethod || raw.cooking_method || raw.method || raw.cookMethod || 'any';

  // Flatten ingredient objects into readable strings
  const ingredients = (raw.ingredients || []).map((ing) => {
    if (typeof ing === 'string') return ing;
    if (typeof ing === 'object' && ing !== null) {
      const item = ing.item ?? ing.name ?? ing.ingredient ?? '';
      const qty  = ing.quantity ?? ing.amount ?? '';
      const unit = ing.unit ?? ing.measurement ?? '';

      // If quantity is already a full string like "2 tablespoons", use it directly
      // and skip unit (which would be garbage like "metric" in this case)
      if (typeof qty === 'string' && qty.trim() !== '') {
        return `${qty} ${item}`.trim();
      }

      // If quantity is a number, combine with unit
      return `${qty}${unit && unit !== 'metric' && unit !== 'other' ? ' ' + unit : ''} ${item}`.trim();
    }
    return String(ing);
  });

  const rawMacros =
    raw.macros || raw.nutritionalInformation || raw.nutrition || raw.nutrients || {};

  // parseNum handles numbers, strings like "Approx 520 kcal", and null/undefined
  const parseNum = (val) => {
    if (val === null || val === undefined) return 0;
    if (typeof val === 'number') return val;
    if (typeof val === 'string') {
      const match = val.match(/[\d.]+/);
      return match ? parseFloat(match[0]) : 0;
    }
    return 0;
  };

  const macros = {
    calories: parseNum(rawMacros.calories ?? rawMacros.calories_per_serving ?? rawMacros.caloriesPerServing ?? 0),
    protein:  parseNum(rawMacros.protein  ?? rawMacros.protein_g  ?? rawMacros.proteinG  ?? 0),
    carbs:    parseNum(rawMacros.carbs    ?? rawMacros.carbohydrates ?? rawMacros.carbohydrates_g ?? rawMacros.carbs_g ?? 0),
    fat:      parseNum(rawMacros.fat      ?? rawMacros.fat_g      ?? rawMacros.fatG      ?? rawMacros.totalFat ?? 0),
    fiber:    parseNum(rawMacros.fiber    ?? rawMacros.fiber_g    ?? rawMacros.fiberG    ?? rawMacros.dietaryFiber ?? 0),
  };

  const tags = raw.tags || raw.keywords || [];

  return {
    title,
    description,
    servings: raw.servings || 1,
    cookingTimeMinutes,
    cookingMethod,
    tools: raw.tools || raw.equipment || [],
    ingredients,
    instructions: raw.instructions || [],
    macros,
    substitutions: raw.substitutions || [],
    tags,
    ...(raw.tweakSummary ? { tweakSummary: raw.tweakSummary } : {}),
  };
};


// ─────────────────────────────────────────────────────────────────────────────
// cleanJsonString()
// Strips ```json ... ``` fences that Gemini sometimes wraps responses in.
// The previous regex failed because it used \n literally instead of \s*
// which didn't match when there were spaces or carriage returns after the fence.
// ─────────────────────────────────────────────────────────────────────────────
const cleanJsonString = (raw) => {
  let cleaned = raw.trim();
  // Remove opening fence: ```json or ``` followed by any whitespace
  cleaned = cleaned.replace(/^`{3,}(?:json)?[\s]*/i, '');
  // Remove closing fence: any whitespace followed by ```
  cleaned = cleaned.replace(/[\s]*`{3,}\s*$/i, '');
  // Find the actual JSON object boundaries as a final safety net
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start !== -1 && end !== -1) {
    cleaned = cleaned.slice(start, end + 1);
  }
  return cleaned.trim();
};

// ─────────────────────────────────────────────────────────────────────────────
// streamRecipe()
// ─────────────────────────────────────────────────────────────────────────────
export const streamRecipe = async (endpoint, payload, onChunk, onDone, onError) => {
  const token = localStorage.getItem('token');

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Failed to connect to AI service');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let accumulatedString = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const dataStr = line.replace('data: ', '').trim();
          if (!dataStr) continue;

          try {
            const parsedData = JSON.parse(dataStr);

            if (parsedData.done) {
              try {
                const cleanJson  = cleanJsonString(accumulatedString);
                const rawRecipe  = JSON.parse(cleanJson);
                console.log('RAW GEMINI RESPONSE:', JSON.stringify(rawRecipe, null, 2)); // ✅
                const finalRecipe = normalizeRecipe(rawRecipe);
                onDone(finalRecipe);
                return;
              } catch (parseError) {
                console.error('Failed to parse final AI response:', accumulatedString);
                onError(new Error('AI returned invalid formatting. Please try again.'));
                return;
              }
            } else if (parsedData.chunk) {
              accumulatedString += parsedData.chunk;
              onChunk(accumulatedString);
            }
          } catch (e) {
            console.error('Error parsing individual SSE chunk:', e);
          }
        }
      }
    }
  } catch (error) {
    onError(error);
  }
};