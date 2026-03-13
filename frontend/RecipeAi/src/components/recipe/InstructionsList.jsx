import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

export default function InstructionsList({ instructions }) {
  // Default to true (expanded) when generated
  const [isExpanded, setIsExpanded] = useState(true);

  if (!instructions?.length) return null;

  return (
    <div>
      {/* Clickable Header Toggle */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between mb-4 group focus:outline-none"
      >
        <h3 className="text-lg font-bold text-zinc-900 dark:text-white group-hover:text-amber-500 transition-colors">
          Instructions
        </h3>
        <div className="p-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 group-hover:bg-amber-500/10 group-hover:text-amber-500 transition-colors">
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {/* Collapsible Content */}
      {isExpanded && (
        <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
          {instructions.map((step, idx) => (
            <div key={idx} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="w-7 h-7 shrink-0 rounded-full bg-amber-500 flex items-center justify-center text-sm font-bold text-white shadow-sm shadow-amber-500/30">
                  {idx + 1}
                </div>
                {idx !== instructions.length - 1 && (
                  <div className="w-0.5 h-full bg-zinc-200 dark:bg-zinc-800 mt-2 rounded-full"></div>
                )}
              </div>
              <p className="text-sm text-zinc-700 dark:text-zinc-300 pt-1 pb-4 leading-relaxed">
                {step}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}