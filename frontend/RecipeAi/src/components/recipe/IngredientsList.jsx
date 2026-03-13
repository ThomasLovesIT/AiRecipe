import { CheckCircle2, UtensilsCrossed } from 'lucide-react';

export default function IngredientsList({ ingredients, tools }) {
  if (!ingredients?.length) return null;

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-3">Ingredients</h3>
        <ul className="space-y-2">
          {ingredients.map((item, idx) => {
            let text = '';

            // 1. If the AI just returned a normal string, use it.
            if (typeof item === 'string') {
              text = item;
            } 
            // 2. If the AI returned an object, stitch the measurement and name together.
            else if (typeof item === 'object') {
              const amount = item.amount || item.quantity || item.measure || '';
              const unit = item.unit || item.measurement || '';
              const name = item.name || item.ingredient || item.item || '';

              // Combine: "2" + "tbsp" + "flour"
              const combined = `${amount} ${unit} ${name}`.replace(/\s+/g, ' ').trim();
              
              // Fallback to JSON stringify if it's some completely unrecognizable object
              text = combined || JSON.stringify(item);
            }

            return (
              <li key={idx} className="flex items-start gap-3 bg-gray-50 dark:bg-zinc-950/50 p-3 rounded-xl border border-zinc-100 dark:border-zinc-800">
                <CheckCircle2 className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <span className="text-sm text-zinc-700 dark:text-zinc-300 capitalize">{text}</span>
              </li>
            );
          })}
        </ul>
      </div>

      {tools?.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-zinc-900 dark:text-white mb-2 flex items-center gap-2">
            <UtensilsCrossed className="w-4 h-4 text-zinc-400" /> Equipment needed
          </h4>
          <div className="flex flex-wrap gap-2">
            {tools.map((tool, idx) => {
              // Same fallback logic just in case tools are objects too
              const toolName = typeof tool === 'string' ? tool : tool.name || tool.equipment || JSON.stringify(tool);
              
              return (
                <span key={idx} className="text-xs font-medium px-2.5 py-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-md border border-zinc-200 dark:border-zinc-700 capitalize">
                  {toolName}
                </span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}