export default function SliderInput({ label, value, min, max, step, unit, onChange }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <label className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{label}</label>
        <span className="text-sm font-bold text-amber-500">{value} {unit}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
      />
    </div>
  );
}