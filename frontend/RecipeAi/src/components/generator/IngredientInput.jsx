import { useState } from 'react';
import { Plus, X } from 'lucide-react';

export default function IngredientInput({ ingredients, onChange }) {
  const [inputValue, setInputValue] = useState('');

  const addIngredient = (e) => {
    e.preventDefault();
    const val = inputValue.trim();
    if (val && !ingredients.includes(val)) {
      onChange([...ingredients, val]);
      setInputValue('');
    }
  };

  const removeIngredient = (ingToRemove) => {
    onChange(ingredients.filter(ing => ing !== ingToRemove));
  };

  return (
    <div>
      <label className="block text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
        What's in your kitchen?
      </label>
      
      <div className="flex gap-2 mb-3">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addIngredient(e)}
          placeholder="e.g. 2 chicken breasts, garlic..."
          className="flex-1 px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
        />
        <button
          type="button"
          onClick={addIngredient}
          className="px-4 py-3 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl hover:opacity-90 transition-opacity"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {ingredients.map((ing) => (
          <span key={ing} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-400 text-sm font-medium border border-amber-500/20">
            {ing}
            <button type="button" onClick={() => removeIngredient(ing)} className="hover:text-amber-900 dark:hover:text-amber-200">
              <X className="w-3.5 h-3.5" />
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}