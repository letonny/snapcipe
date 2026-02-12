import type { RecipeResponse } from "@/lib/api";

interface RecipeDisplayProps {
  recipe: RecipeResponse;
}

export default function RecipeDisplay({ recipe }: RecipeDisplayProps) {
  return (
    <div className="animate-fade-in-up space-y-6">
      {/* Recipe title card */}
      <div className="rounded-2xl bg-gradient-to-br from-tomato-500 to-carrot-500 p-6 text-white shadow-lg">
        <h2 className="font-heading text-2xl font-bold leading-tight md:text-3xl">
          {recipe.title}
        </h2>
        <div className="mt-3 flex flex-wrap gap-3">
          <Badge icon={"\u23F1\uFE0F"} value={recipe.cook_time} />
          <Badge icon={"\uD83D\uDCCA"} value={recipe.difficulty} />
        </div>
      </div>

      {/* Ingredients used */}
      <Section icon={"\uD83E\uDD5A"} title="Ingredients Used">
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {recipe.ingredients_used.map((item, i) => (
            <li
              key={i}
              className="flex items-center gap-2 rounded-lg bg-herb-50 px-3 py-2 text-sm text-herb-800"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-herb-500 text-[10px] font-bold text-white">
                {"\u2713"}
              </span>
              {item}
            </li>
          ))}
        </ul>
      </Section>

      {/* Missing ingredients */}
      {recipe.missing_ingredients.length > 0 && (
        <Section icon={"\uD83D\uDED2"} title="You May Need">
          <div className="flex flex-wrap gap-2">
            {recipe.missing_ingredients.map((item, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1 rounded-full border border-carrot-200 bg-carrot-50 px-3 py-1.5 text-sm font-medium text-carrot-700"
              >
                <span className="text-xs">{"\u2795"}</span>
                {item}
              </span>
            ))}
          </div>
        </Section>
      )}

      {/* Steps */}
      <Section icon={"\uD83D\uDCD6"} title="Instructions">
        <ol className="space-y-4">
          {recipe.steps.map((step) => (
            <li key={step.step_number} className="flex gap-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-tomato-500 to-carrot-500 text-sm font-bold text-white shadow-md">
                {step.step_number}
              </span>
              <div className="flex-1 rounded-xl border border-warm-100 bg-cream-50 px-4 py-3 text-sm leading-relaxed text-warm-700 shadow-sm">
                {step.instruction}
              </div>
            </li>
          ))}
        </ol>
      </Section>

      {/* Chef note */}
      {recipe.chef_note && (
        <div className="rounded-2xl border-2 border-dashed border-carrot-300 bg-carrot-50 p-5">
          <div className="flex items-start gap-3">
            <span className="text-2xl">{"\uD83D\uDC68\u200D\uD83C\uDF73"}</span>
            <div>
              <p className="font-heading text-base font-semibold text-carrot-800">
                Chef&apos;s Note
              </p>
              <p className="mt-1 text-sm leading-relaxed text-carrot-700">
                {recipe.chef_note}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Badge({ icon, value }: { icon: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-sm font-medium backdrop-blur-sm">
      <span>{icon}</span>
      {value}
    </span>
  );
}

function Section({
  icon,
  title,
  children,
}: {
  icon: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="font-heading mb-3 flex items-center gap-2 text-base font-semibold text-warm-800">
        <span className="text-lg">{icon}</span>
        {title}
      </h3>
      {children}
    </div>
  );
}
