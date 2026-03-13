import { Flame, Microwave, ChefHat  , Thermometer } from 'lucide-react';


export default function MethodChips({ selected, onChange }) {
  const methods = [
    { id: 'stovetop', label: 'Stove', icon: Flame },
    { id: 'oven', label: 'Oven', icon: ChefHat   },
    { id: 'microwave', label: 'Microwave', icon: Microwave },
    { id: 'slowcooker', label: 'Slow Cook', icon: Thermometer },
  ];

  return (
    <div>
      <label className="block text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-2">Cooking Method</label>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {methods.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            className={`flex flex-col items-center justify-center py-3 px-2 rounded-xl border transition-all ${
              selected === id
                ? 'bg-amber-500/10 border-amber-500 text-amber-600 dark:text-amber-500'
                : 'bg-transparent border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 hover:border-amber-500/50'
            }`}
          >
            <Icon className="w-5 h-5 mb-1" />
            <span className="text-xs font-medium">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}