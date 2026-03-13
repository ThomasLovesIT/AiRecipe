import { Flame } from 'lucide-react';

export default function MacrosBadges({ macros }) {
  if (!macros) return null;

  return (
    <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-2">
      <div className="flex flex-col items-center justify-center min-w-[72px] py-2 px-3 bg-amber-500/10 dark:bg-amber-500/20 rounded-2xl border border-amber-500/20">
        <Flame className="w-4 h-4 text-amber-600 dark:text-amber-400 mb-1" />
        <span className="text-lg font-bold text-amber-700 dark:text-amber-400 leading-none">{macros.calories}</span>
        <span className="text-[10px] font-medium text-amber-600/80 dark:text-amber-400/80 uppercase mt-1">Kcal</span>
      </div>
      
      <div className="flex flex-col items-center justify-center min-w-[72px] py-2 px-3 bg-blue-500/10 dark:bg-blue-500/20 rounded-2xl border border-blue-500/20">
        <span className="text-lg font-bold text-blue-700 dark:text-blue-400 leading-none">{macros.protein}g</span>
        <span className="text-[10px] font-medium text-blue-600/80 dark:text-blue-400/80 uppercase mt-1">Protein</span>
      </div>

      <div className="flex flex-col items-center justify-center min-w-[72px] py-2 px-3 bg-green-500/10 dark:bg-green-500/20 rounded-2xl border border-green-500/20">
        <span className="text-lg font-bold text-green-700 dark:text-green-400 leading-none">{macros.carbs}g</span>
        <span className="text-[10px] font-medium text-green-600/80 dark:text-green-400/80 uppercase mt-1">Carbs</span>
      </div>

      <div className="flex flex-col items-center justify-center min-w-[72px] py-2 px-3 bg-yellow-500/10 dark:bg-yellow-500/20 rounded-2xl border border-yellow-500/20">
        <span className="text-lg font-bold text-yellow-700 dark:text-yellow-400 leading-none">{macros.fat}g</span>
        <span className="text-[10px] font-medium text-yellow-600/80 dark:text-yellow-400/80 uppercase mt-1">Fat</span>
      </div>
    </div>
  );
}