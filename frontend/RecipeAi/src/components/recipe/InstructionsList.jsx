export default function InstructionsList({ instructions }) {
  if (!instructions?.length) return null;

  return (
    <div>
      <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-4">Instructions</h3>
      <div className="space-y-4">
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
    </div>
  );
}