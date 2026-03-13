import { Info, ArrowRight } from 'lucide-react';

export default function SubstitutionsPanel({ substitutions }) {
  if (!substitutions || substitutions.length === 0) return null;

  return (
    <div className="bg-amber-50 dark:bg-amber-500/5 border border-amber-200 dark:border-amber-500/20 rounded-2xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <Info className="w-4 h-4 text-amber-600 dark:text-amber-500" />
        <h4 className="text-sm font-bold text-amber-900 dark:text-amber-500">Suggested Swaps</h4>
      </div>
      <div className="space-y-2">
        {substitutions.map((sub, idx) => (
          <div key={idx} className="flex items-center justify-between bg-white dark:bg-zinc-900/50 p-2.5 rounded-xl border border-amber-100 dark:border-amber-500/10">
            <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400 line-through decoration-zinc-400/50">{sub.ingredient}</span>
            <ArrowRight className="w-3.5 h-3.5 text-amber-500 mx-2 shrink-0" />
            <span className="text-xs font-bold text-amber-700 dark:text-amber-400">{sub.alternative}</span>
          </div>
        ))}
      </div>
    </div>
  );
}