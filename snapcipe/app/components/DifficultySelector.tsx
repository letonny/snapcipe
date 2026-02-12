"use client";

interface DifficultySelectorProps {
  difficulty: string;
  cuisine: string;
  onDifficultyChange: (d: string) => void;
  onCuisineChange: (c: string) => void;
  onGenerate: () => void;
  isLoading: boolean;
}

const DIFFICULTIES = [
  { label: "Easy", icon: "\u2B50", description: "Quick & simple" },
  { label: "Medium", icon: "\u2B50\u2B50", description: "Some skill needed" },
  { label: "Hard", icon: "\u2B50\u2B50\u2B50", description: "Chef-level" },
];

export default function DifficultySelector({
  difficulty,
  cuisine,
  onDifficultyChange,
  onCuisineChange,
  onGenerate,
  isLoading,
}: DifficultySelectorProps) {
  return (
    <div className="animate-fade-in-up space-y-6">
      {/* Difficulty */}
      <div>
        <label className="font-heading mb-3 block text-base font-semibold text-warm-800">
          Difficulty Level
        </label>
        <div className="grid grid-cols-3 gap-3">
          {DIFFICULTIES.map((d) => (
            <button
              key={d.label}
              onClick={() => onDifficultyChange(d.label)}
              className={`rounded-xl border-2 px-4 py-3 text-center transition-all duration-200 ${
                difficulty === d.label
                  ? "border-tomato-500 bg-tomato-50 shadow-md"
                  : "border-warm-200 bg-cream-50 hover:border-carrot-400 hover:bg-carrot-50"
              }`}
            >
              <div className="text-lg">{d.icon}</div>
              <div
                className={`text-sm font-semibold ${
                  difficulty === d.label ? "text-tomato-700" : "text-warm-600"
                }`}
              >
                {d.label}
              </div>
              <div className="text-xs text-warm-400">{d.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Cuisine */}
      <div>
        <label
          htmlFor="cuisine"
          className="font-heading mb-2 block text-base font-semibold text-warm-800"
        >
          Cuisine Style
          <span className="ml-1 text-sm font-normal text-warm-400">
            (optional)
          </span>
        </label>
        <input
          id="cuisine"
          type="text"
          value={cuisine}
          onChange={(e) => onCuisineChange(e.target.value)}
          placeholder='e.g. Italian, Mexican, Japanese, or "Any"'
          className="w-full rounded-xl border-2 border-warm-200 bg-cream-50 px-4 py-3 text-sm text-warm-800 placeholder-warm-300 outline-none transition-all focus:border-carrot-500 focus:bg-white focus:shadow-md"
        />
      </div>

      {/* Generate button */}
      <button
        onClick={onGenerate}
        disabled={isLoading}
        className="group flex w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-tomato-500 to-carrot-500 px-6 py-4 text-base font-bold text-white shadow-lg transition-all duration-200 hover:from-tomato-600 hover:to-carrot-600 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoading ? (
          <>
            <Spinner />
            <span className="animate-pulse-soft">
              Cooking up your recipe...
            </span>
          </>
        ) : (
          <>
            <span className="text-xl transition-transform group-hover:scale-110">
              {"\uD83D\uDC68\u200D\uD83C\uDF73"}
            </span>
            Generate Recipe
          </>
        )}
      </button>
    </div>
  );
}

function Spinner() {
  return (
    <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
      />
    </svg>
  );
}
