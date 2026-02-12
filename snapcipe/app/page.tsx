"use client";

import { useState, useEffect, useCallback } from "react";
import ImageUpload from "./components/ImageUpload";
import IngredientList from "./components/IngredientList";
import DifficultySelector from "./components/DifficultySelector";
import RecipeDisplay from "./components/RecipeDisplay";
import { detectIngredients, generateRecipe } from "@/lib/api";
import type { RecipeResponse } from "@/lib/api";

type Step = "upload" | "configure" | "recipe";

const STEPS: { key: Step; label: string; icon: string }[] = [
  { key: "upload", label: "Upload", icon: "\uD83D\uDCF7" },
  { key: "configure", label: "Configure", icon: "\u2699\uFE0F" },
  { key: "recipe", label: "Recipe", icon: "\uD83C\uDF72" },
];

export default function Home() {
  const [step, setStep] = useState<Step>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState("Easy");
  const [cuisine, setCuisine] = useState("Any");
  const [recipe, setRecipe] = useState<RecipeResponse | null>(null);

  const [detecting, setDetecting] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "error" | "success";
    visible: boolean;
  } | null>(null);

  const showToast = useCallback(
    (message: string, type: "error" | "success" = "error") => {
      setToast({ message, type, visible: true });
    },
    []
  );

  // Auto-dismiss toast after 5 seconds
  useEffect(() => {
    if (!toast?.visible) return;
    const timer = setTimeout(() => {
      setToast((prev) => (prev ? { ...prev, visible: false } : null));
    }, 5000);
    return () => clearTimeout(timer);
  }, [toast?.visible]);

  // Clear toast from DOM after exit animation
  useEffect(() => {
    if (toast && !toast.visible) {
      const timer = setTimeout(() => setToast(null), 300);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleFileSelected = (f: File) => {
    setFile(f);
  };

  const handleDetect = async () => {
    if (!file) return;
    setDetecting(true);
    try {
      const res = await detectIngredients(file);
      setIngredients(res.ingredients);
      if (res.ingredients.length === 0) {
        showToast(
          "No food items detected. Try a photo with visible ingredients.",
          "error"
        );
      } else {
        showToast(
          `Found ${res.ingredients.length} ingredient${res.ingredients.length > 1 ? "s" : ""}!`,
          "success"
        );
      }
      setStep("configure");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Detection failed. Please try again."
      );
    } finally {
      setDetecting(false);
    }
  };

  const handleGenerate = async () => {
    if (ingredients.length === 0) return;
    setGenerating(true);
    try {
      const res = await generateRecipe({
        ingredients,
        difficulty,
        cuisine: cuisine || "Any",
      });
      setRecipe(res);
      setStep("recipe");
      showToast("Recipe ready! Bon app\u00E9tit!", "success");
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : "Recipe generation failed. Please try again."
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleReset = () => {
    setStep("upload");
    setFile(null);
    setIngredients([]);
    setDifficulty("Easy");
    setCuisine("Any");
    setRecipe(null);
  };

  const stepIndex = STEPS.findIndex((s) => s.key === step);

  return (
    <div className="flex min-h-screen flex-col bg-cream-100">
      {/* Toast notification */}
      {toast && (
        <div className="fixed top-4 left-1/2 z-50 -translate-x-1/2">
          <div
            className={`flex items-center gap-3 rounded-xl px-5 py-3 shadow-xl ${
              toast.visible ? "animate-toast-in" : "animate-toast-out"
            } ${
              toast.type === "error"
                ? "border border-tomato-200 bg-tomato-50 text-tomato-700"
                : "border border-herb-200 bg-herb-50 text-herb-700"
            }`}
          >
            <span className="text-lg">
              {toast.type === "error" ? "\u26A0\uFE0F" : "\u2705"}
            </span>
            <p className="text-sm font-medium">{toast.message}</p>
            <button
              onClick={() =>
                setToast((prev) =>
                  prev ? { ...prev, visible: false } : null
                )
              }
              className="ml-2 text-current opacity-50 hover:opacity-100"
            >
              {"\u2715"}
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="border-b border-warm-100 bg-white/80 px-4 py-6 text-center backdrop-blur-sm">
        <h1 className="font-heading text-4xl font-bold tracking-tight text-warm-800 md:text-5xl">
          Snap<span className="text-tomato-500">Recipe</span>
        </h1>
        <p className="mt-2 text-sm text-warm-400 md:text-base">
          Snap a photo. Detect ingredients. Get a delicious recipe.
        </p>
      </header>

      {/* Progress steps */}
      <div className="mx-auto flex w-full max-w-md items-center justify-center gap-0 px-4 py-6">
        {STEPS.map((s, i) => (
          <div key={s.key} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full text-lg transition-all duration-300 ${
                  i <= stepIndex
                    ? "bg-gradient-to-br from-tomato-500 to-carrot-500 shadow-md"
                    : "bg-warm-200"
                }`}
              >
                <span
                  className={i <= stepIndex ? "" : "grayscale opacity-50"}
                >
                  {s.icon}
                </span>
              </div>
              <span
                className={`mt-1.5 text-xs font-medium ${
                  i <= stepIndex ? "text-tomato-600" : "text-warm-300"
                }`}
              >
                {s.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={`mx-2 mb-5 h-0.5 w-12 rounded-full transition-colors duration-300 sm:w-20 ${
                  i < stepIndex ? "bg-carrot-400" : "bg-warm-200"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Main content */}
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-12">
        <div className="rounded-3xl border border-warm-100 bg-white p-6 shadow-xl md:p-8">
          {/* Step 1: Upload */}
          {step === "upload" && (
            <div className="space-y-5">
              <ImageUpload
                onFileSelected={handleFileSelected}
                isLoading={detecting}
              />

              {file && (
                <button
                  onClick={handleDetect}
                  disabled={detecting}
                  className="group flex w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-herb-500 to-herb-600 px-6 py-4 text-base font-bold text-white shadow-lg transition-all duration-200 hover:from-herb-600 hover:to-herb-700 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {detecting ? (
                    <>
                      <Spinner />
                      <span className="animate-pulse-soft">
                        Scanning ingredients...
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-xl transition-transform group-hover:scale-110">
                        {"\uD83D\uDD0D"}
                      </span>
                      Detect Ingredients
                    </>
                  )}
                </button>
              )}
            </div>
          )}

          {/* Step 2: Configure */}
          {step === "configure" && (
            <div className="space-y-6">
              <IngredientList ingredients={ingredients} />

              <div className="h-px bg-warm-100" />

              <DifficultySelector
                difficulty={difficulty}
                cuisine={cuisine}
                onDifficultyChange={setDifficulty}
                onCuisineChange={setCuisine}
                onGenerate={handleGenerate}
                isLoading={generating}
              />

              <button
                onClick={() => setStep("upload")}
                className="group flex w-full items-center justify-center gap-2 rounded-xl border-2 border-warm-200 px-6 py-3 text-sm font-semibold text-warm-500 transition-all hover:border-carrot-300 hover:bg-carrot-50 hover:text-carrot-700"
              >
                <span className="transition-transform group-hover:-translate-x-0.5">
                  {"\u2190"}
                </span>
                Upload a different image
              </button>
            </div>
          )}

          {/* Step 3: Recipe */}
          {step === "recipe" && recipe && (
            <div className="space-y-6">
              <RecipeDisplay recipe={recipe} />
              <button
                onClick={handleReset}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-tomato-500 to-carrot-500 px-6 py-4 text-base font-bold text-white shadow-lg transition-all hover:from-tomato-600 hover:to-carrot-600 hover:shadow-xl"
              >
                <span className="text-xl transition-transform group-hover:rotate-180 duration-500">
                  {"\u21BB"}
                </span>
                Start Over with New Photo
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-warm-100 bg-white/60 px-4 py-4 text-center backdrop-blur-sm">
        <p className="text-xs text-warm-400">
          Powered by YOLOv8 + Google Gemini AI &middot; SnapRecipe
        </p>
      </footer>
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
