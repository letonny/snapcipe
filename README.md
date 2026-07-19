# 🍳 SnapRecipe

A full-stack AI-powered recipe generator that detects ingredients from a photo and generates a personalized recipe using computer vision and a large language model.

---

## Features

- **Computer vision ingredient detection** via YOLOv8
- **AI recipe generation** powered by Google Gemini 1.5 Flash
- **Drag-and-drop image upload** with external URL support via proxy
- **Cuisine style selector** with free-text input
- **Difficulty level selection** (Easy, Medium, Hard)
- **Categorized ingredient display** (Fruit, Vegetable, Protein, Other)
- **Structured recipe output** with steps, missing ingredients, and a chef's note
- **Non-blocking inference** using thread pool execution

---

## Technologies

**Backend**
- Python
- FastAPI
- YOLOv8 (Ultralytics)
- Google Gemini AI (`google-generativeai`)
- OpenCV
- Pydantic
- httpx

**Frontend**
- TypeScript
- Next.js
- React
- Tailwind CSS

---

## Architecture

```text
+------------------+        HTTP/FormData        +-------------------------+
|   Next.js        |  ----------------------->   |   FastAPI Backend       |
|   Frontend       |                             |-------------------------|
|------------------|  <-----------------------   | POST /detect            |
| ImageUpload      |        JSON Response        |   YOLOv8 Inference      |
| IngredientList   |                             |   (ThreadPool)          |
| DifficultySelector                             |                         |
| RecipeDisplay    |  ----------------------->   | POST /generate-recipe   |
+------------------+        RecipeRequest        |   Gemini 1.5 Flash      |
                                                 |                         |
         +----------------+                      | POST /proxy-image       |
         | External Image |  <----------------   |   CORS Image Proxy      |
         +----------------+   httpx fetch        +-------------------------+
```

---

## API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/detect` | `POST` | Accepts an image file, runs YOLOv8, returns detected food ingredients |
| `/generate-recipe` | `POST` | Accepts ingredients + difficulty + cuisine, returns a structured recipe from Gemini |
| `/proxy-image` | `POST` | Fetches an external image URL server-side to bypass browser CORS restrictions |
| `/` | `GET` | Health check — confirms the backend is active |

---

## How It Works

1. The user uploads or drags a photo of their ingredients onto the frontend.
2. If the image comes from an external URL (e.g. dragged from Google Images), the frontend routes it through `/proxy-image` to fetch it server-side and avoid CORS issues.
3. The image is sent to `/detect`, where it is decoded with OpenCV and passed to YOLOv8 running in a thread pool to keep the server non-blocking.
4. Detected ingredients that match a known food class list are returned to the frontend and displayed with category badges.
5. The user selects a difficulty level and optionally specifies a cuisine style.
6. The frontend sends the ingredient list, difficulty, and cuisine to `/generate-recipe`.
7. Gemini 1.5 Flash generates a structured recipe as a JSON object matching the `RecipeResponse` schema (title, cook time, difficulty, ingredients used, missing ingredients, step-by-step instructions, and a chef's note).
8. The recipe is rendered in the `RecipeDisplay` component.

---

## Recipe Response Schema

```json
{
  "title": "string",
  "cook_time": "string",
  "difficulty": "string",
  "ingredients_used": ["string"],
  "missing_ingredients": ["string"],
  "steps": [
    { "step_number": 1, "instruction": "string" }
  ],
  "chef_note": "string"
}
```

---

## Setup

**Backend**

```bash
# Install dependencies
pip install -r requirements.txt

# Add your Gemini API key
echo "GEMINI_API_KEY=your_key_here" > .env

# Run the server
uvicorn main:app --reload
```

**Frontend**

```bash
npm install
npm run dev
```

The backend runs on `http://localhost:8000` and the frontend on `http://localhost:3000`.

---

## File Validation

| Constraint | Limit |
|---|---|
| Allowed types | JPEG, PNG, WebP |
| Max file size | 10 MB |
| Detection scope | 34 known food classes (fruits, vegetables, proteins, and common items) |

---

## Future Improvements

- Swap YOLOv8n for a food-specific model trained on a broader ingredient dataset.
- Allow users to manually add or remove detected ingredients before generating.
- Add dietary restriction presets (vegan, gluten-free, dairy-free).
- Support recipe saving and a personal recipe history.
- Enable meal planning across multiple recipes.
- Add a nutrition estimate alongside each generated recipe.
- Deploy backend to a cloud provider with GPU support for faster inference.
