const API_BASE = "http://localhost:8000";

export interface DetectResponse {
  message: string;
  detected_count: number;
  ingredients: string[];
}

export interface RecipeStep {
  step_number: number;
  instruction: string;
}

export interface RecipeResponse {
  title: string;
  cook_time: string;
  difficulty: string;
  ingredients_used: string[];
  missing_ingredients: string[];
  steps: RecipeStep[];
  chef_note: string;
}

export interface RecipeRequest {
  ingredients: string[];
  difficulty: string;
  cuisine?: string;
}

export async function detectIngredients(file: File): Promise<DetectResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/detect`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: "Detection failed" }));
    throw new Error(error.detail || "Detection failed");
  }

  return res.json();
}

export async function generateRecipe(
  request: RecipeRequest
): Promise<RecipeResponse> {
  const res = await fetch(`${API_BASE}/generate-recipe`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: "Recipe generation failed" }));
    throw new Error(error.detail || "Recipe generation failed");
  }

  return res.json();
}
