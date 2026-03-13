import { Clock, Users, ChefHat, BookmarkCheck, BookmarkPlus } from 'lucide-react';
import MacrosBadges from './MacrosBadges';
import IngredientsList from './IngredientsList';
import InstructionsList from './InstructionsList';
import SubstitutionsPanel from './SubstitutionsPanel';

export default function RecipeCard({ recipe, onSave, isSaved }) {
  if (!recipe) return null;

  // Calculate safe time fallback
  const safeTime = recipe.cookingTimeMinutes || '--';

  // Safe method fallback
  const safeMethod = recipe.cookingMethod || recipe.method;

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-[32px] overflow-hidden shadow-xl shadow-zinc-200/20 dark:shadow-black/40 border border-zinc-100 dark:border-zinc-800 transition-colors">
      
      {/* Header section */}
      <div className="p-6 pb-0">
        <div className="flex flex-wrap gap-2 mb-4">
          {recipe.tags?.map(tag => (
            <span key={tag} className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 text-[10px] font-bold uppercase tracking-wider rounded-full">
              {tag}
            </span>
          ))}
        </div>
        
        <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white leading-tight mb-3">
          {recipe.title}
        </h2>
        
        <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed mb-6">
          {recipe.description || ''}
        </p>

        {/* Info row */}
        <div className="flex flex-wrap items-center gap-4 sm:gap-6 w-full pb-6 border-b border-zinc-100 dark:border-zinc-800">
          
          {/* Time */}
          <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
            <Clock className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-semibold">{safeTime}m</span>
          </div>
          
          {/* Servings */}
          <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
            <Users className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-semibold">{recipe.servings || '--'} serves</span>
          </div>
          
          {/* Method */}
          {safeMethod && (
            <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300 capitalize">
              <ChefHat className="w-4 h-4 text-amber-500" />
              <span className="text-sm font-semibold">{safeMethod}</span>
            </div>
          )}

        </div>
      </div>

      {/* Content section */}
      <div className="p-6 space-y-8">
        
        <MacrosBadges macros={recipe.macros} />
        
        <IngredientsList ingredients={recipe.ingredients} tools={recipe.tools} />
        <SubstitutionsPanel substitutions={recipe.substitutions} />
        <InstructionsList instructions={recipe.instructions} />
        
        {/* Save Button */}
        <button
          onClick={onSave}
          disabled={isSaved}
          className={`w-full flex justify-center items-center py-4 px-4 rounded-2xl text-sm font-bold transition-all active:scale-[0.98] ${
            isSaved 
              ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 cursor-not-allowed' 
              : 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm'
          }`}
        >
          {isSaved ? (
            <>
              <BookmarkCheck className="w-5 h-5 mr-2" />
              Saved to Cookbook
            </>
          ) : (
            <>
              <BookmarkPlus className="w-5 h-5 mr-2" />
              Save to Cookbook
            </>
          )}
        </button>
      </div>
    </div>
  );
}