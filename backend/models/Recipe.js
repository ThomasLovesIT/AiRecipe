import mongoose from 'mongoose';

const macrosSchema = new mongoose.Schema(
  {
    calories: { type: Number, default: 0 },
    protein:  { type: Number, default: 0 },
    carbs:    { type: Number, default: 0 },
    fat:      { type: Number, default: 0 },
    fiber:    { type: Number, default: 0 },
  },
  { _id: false }
);

// Each substitution suggestion from the AI
const substitutionSchema = new mongoose.Schema(
  {
    ingredient:  { type: String, required: true }, // "heavy cream"
    alternative: { type: String, required: true }, // "coconut milk or evaporated milk"
  },
  { _id: false }
);

// Each message in the tweak conversation history
const tweakMessageSchema = new mongoose.Schema(
  {
    role:      { type: String, enum: ['user', 'assistant'], required: true },
    content:   { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const recipeSchema = new mongoose.Schema(
  {
    // ── Ownership ────────────────────────────────────────────────
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    // ── Core Content ─────────────────────────────────────────────
    title: {
      type: String,
      required: [true, 'Recipe title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [300, 'Description cannot exceed 300 characters'],
      default: '',
    },
    ingredients:  { type: [String], required: true },
    instructions: { type: [String], required: true },
    tools:        { type: [String], default: [] },
    macros:       { type: macrosSchema, default: () => ({}) },

    // ── Substitutions (AI-suggested swaps) ───────────────────────
    substitutions: { type: [substitutionSchema], default: [] },

    // ── Tweak Chat History ───────────────────────────────────────
    // Saved when user chooses to keep the recipe after tweaking.
    // Gives context on what modifications were made.
    tweakHistory: { type: [tweakMessageSchema], default: [] },

    // ── Constraints ──────────────────────────────────────────────
    cookingMethod: {
      type: String,
      enum: {
        values: ['oven', 'air_fryer', 'microwave', 'stovetop', 'no_cook', 'any'],
        message: '{VALUE} is not a supported cooking method',
      },
      required: true,
    },
    cookingTimeMinutes: { type: Number, min: 1, max: 480, default: null },
    calorieLimit:       { type: Number, min: 50, max: 5000, default: null },

    // ── Input Snapshot ────────────────────────────────────────────
    inputIngredients: { type: [String], default: [] },
    inputImage:       { type: String, default: null },

    // ── Result Photo (Path B) ─────────────────────────────────────
    resultImage: {
      url:        { type: String, default: null },
      publicId:   { type: String, default: null },
      uploadedAt: { type: Date, default: null },
    },

    // ── Meta ──────────────────────────────────────────────────────
    isFavorite: { type: Boolean, default: false },
    tags:       { type: [String], default: [] },
    servings:   { type: Number, default: 1, min: 1 },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

recipeSchema.virtual('hasResultPhoto').get(function () {
  return !!this.resultImage?.url;
});

recipeSchema.virtual('wasTweaked').get(function () {
  return this.tweakHistory.length > 0;
});

recipeSchema.index({ userId: 1, createdAt: -1 });
recipeSchema.index({ userId: 1, isFavorite: 1 });
recipeSchema.index({ userId: 1, cookingMethod: 1 });

recipeSchema.post('save', async function () {
  if (this.isNew) {
    await mongoose.model('User').findByIdAndUpdate(this.userId, {
      $inc: { savedRecipeCount: 1 },
    });
  }
});

recipeSchema.post('findOneAndDelete', async function (doc) {
  if (doc) {
    await mongoose.model('User').findByIdAndUpdate(doc.userId, {
      $inc: { savedRecipeCount: -1 },
    });
  }
});

const Recipe = mongoose.model('Recipe', recipeSchema);
export default Recipe;