import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import IngredientInput from './IngredientInput';
import MethodChips from './MethodChips';
import SliderInput from './SliderInput';
import DishRequestInput from './DishRequestInput';

export default function GeneratorForm({ onSubmit }) {
  const [formData, setFormData] = useState({
    ingredients: [],
    cookingMethod: 'stovetop',
    cookingTimeMinutes: 30,
    calorieLimit: 1000, 
    dishRequest: '',
  });

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.ingredients.length === 0 && !formData.dishRequest) return;
    
    // Future integration: If dishRequest exists, we'll pop the IngredientChecklistModal here.
    // For now, directly call generate.
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 bg-white dark:bg-zinc-900 p-6 rounded-3xl shadow-xl shadow-zinc-200/20 dark:shadow-black/40 border border-zinc-100 dark:border-zinc-800">
      
      <IngredientInput 
        ingredients={formData.ingredients} 
        onChange={(ings) => updateField('ingredients', ings)} 
      />

      <MethodChips 
        selected={formData.cookingMethod} 
        onChange={(val) => updateField('cookingMethod', val)} 
      />

      <div className="space-y-6">
        <SliderInput 
          label="Max Cooking Time" 
          value={formData.cookingTimeMinutes} 
          min={5} max={120} step={5} unit="mins"
          onChange={(val) => updateField('cookingTimeMinutes', val)} 
        />
       <SliderInput 
          label="Target Calories" 
          value={formData.calorieLimit}           
          min={100} max={1500} step={50} unit="kcal"
          onChange={(val) => updateField('calorieLimit', val)}  // FIX: was "calories"
        />
      </div>

      <DishRequestInput 
        value={formData.dishRequest} 
        onChange={(val) => updateField('dishRequest', val)} 
      />

      <button
        type="submit"
        disabled={formData.ingredients.length === 0 && !formData.dishRequest}
        className="w-full flex justify-center items-center py-4 px-4 border border-transparent rounded-2xl shadow-sm text-sm font-bold text-white bg-amber-500 hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98] dark:focus:ring-offset-zinc-900"
      >
        <Sparkles className="w-5 h-5 mr-2" />
        Generate Recipe
      </button>
    </form>
  );
}