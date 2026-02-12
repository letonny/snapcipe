const FRUITS = new Set([
  "apple", "banana", "orange", "strawberry", "grape",
]);

const VEGETABLES = new Set([
  "broccoli", "carrot", "tomato", "onion", "lettuce",
  "spinach", "cucumber",
]);

const PROTEINS = new Set([
  "chicken", "beef", "pork", "fish", "egg",
]);

type IngredientType = "fruit" | "vegetable" | "protein" | "other";

function getIngredientType(name: string): IngredientType {
  const lower = name.toLowerCase();
  if (FRUITS.has(lower)) return "fruit";
  if (VEGETABLES.has(lower)) return "vegetable";
  if (PROTEINS.has(lower)) return "protein";
  return "other";
}

const typeStyles: Record<IngredientType, string> = {
  fruit:
    "bg-carrot-100 text-carrot-700 border-carrot-200",
  vegetable:
    "bg-herb-100 text-herb-700 border-herb-200",
  protein:
    "bg-tomato-100 text-tomato-700 border-tomato-200",
  other:
    "bg-warm-100 text-warm-600 border-warm-200",
};

const typeIcons: Record<IngredientType, string> = {
  fruit: "\uD83C\uDF4A",
  vegetable: "\uD83E\uDD66",
  protein: "\uD83E\uDD69",
  other: "\uD83C\uDF7D\uFE0F",
};

interface IngredientListProps {
  ingredients: string[];
}

export default function IngredientList({ ingredients }: IngredientListProps) {
  if (ingredients.length === 0) {
    return (
      <div className="animate-fade-in-up rounded-2xl border border-carrot-200 bg-carrot-50 p-5 text-center">
        <p className="font-heading text-lg font-semibold text-carrot-700">
          No ingredients detected
        </p>
        <p className="mt-1 text-sm text-carrot-600">
          Try uploading a clearer photo with visible ingredients.
        </p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up">
      <h3 className="font-heading mb-4 text-lg font-semibold text-warm-800">
        Detected Ingredients
        <span className="ml-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-herb-500 text-xs font-bold text-white">
          {ingredients.length}
        </span>
      </h3>
      <div className="flex flex-wrap gap-2">
        {ingredients.map((item) => {
          const type = getIngredientType(item);
          return (
            <span
              key={item}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium shadow-sm transition-transform hover:scale-105 ${typeStyles[type]}`}
            >
              <span className="text-base">{typeIcons[type]}</span>
              {item.charAt(0).toUpperCase() + item.slice(1)}
            </span>
          );
        })}
      </div>
      <div className="mt-3 flex gap-4 text-xs text-warm-400">
        <span>
          <span className="inline-block h-2 w-2 rounded-full bg-carrot-400" />{" "}
          Fruit
        </span>
        <span>
          <span className="inline-block h-2 w-2 rounded-full bg-herb-400" />{" "}
          Vegetable
        </span>
        <span>
          <span className="inline-block h-2 w-2 rounded-full bg-tomato-400" />{" "}
          Protein
        </span>
        <span>
          <span className="inline-block h-2 w-2 rounded-full bg-warm-300" />{" "}
          Other
        </span>
      </div>
    </div>
  );
}
