# Recipe Book

A React + TypeScript recipe manager: browse a seeded collection, search and filter, then add, edit, scale, and delete your own recipes — all persisted in localStorage.

## Features

- Browse 8 seed recipes across 6 categories (breakfast, lunch, dinner, dessert, snack, drink) from `src/data/seed.ts`.
- Search recipes by name, description, or ingredient and filter by category (`src/utils/recipe.ts`).
- Sort recipes by newest, name, or quickest total time (`src/utils/recipe.ts`).
- Add, edit, and delete recipes through a modal form (`src/components/RecipeForm/RecipeForm.tsx`).
- Plain-text ingredient lines like `2 cups flour` are parsed into structured ingredients with live read/skip feedback (`src/utils/ingredients.ts`).
- Detail dialog with a servings stepper that scales ingredient amounts and reformats fractions (`src/components/RecipeDetail/RecipeDetail.tsx`).
- Recipes persist across reloads via a generic localStorage-backed hook (`src/hooks/useLocalStorageState.ts`).
- Accessible modals: `role="dialog"`, `aria-modal`, Escape-to-close, and overlay click handling.

## Run it

```sh
npm install
npm run dev
```

Other scripts (from `package.json`): `npm run build` (type-check + Vite build), `npm run preview`, `npm run lint` (oxlint).

## Key files

| Path | What it does |
| --- | --- |
| `index.html` | HTML shell; sets the title "Recipe Book" and loads `/src/main.tsx`. |
| `src/main.tsx` | Entry point; renders `<App />` into `#root` inside `<StrictMode>`. |
| `src/App.tsx` | Top-level component; owns recipe, filter, selection, and form state. |
| `src/types.ts` | Shared types: `Recipe`, `Ingredient`, `RecipeFilters`, `CategoryId`, `Difficulty`, `SortId`. |
| `src/data/seed.ts` | `CATEGORIES`, category/difficulty labels, and `SEED_RECIPES` (8 recipes). |
| `src/hooks/useRecipes.ts` | `useRecipes()` hook exposing `addRecipe`, `updateRecipe`, `removeRecipe`. |
| `src/hooks/useLocalStorageState.ts` | Generic `useState` synced to `localStorage`. |
| `src/utils/recipe.ts` | `filterRecipes()` (search/filter/sort) and `recipeTotalMinutes()`. |
| `src/utils/ingredients.ts` | Ingredient line parsing, formatting, and scaled-amount formatting. |
| `src/components/Filters/Filters.tsx` | Search input, category buttons, sort select, "New recipe" button. |
| `src/components/RecipeGrid/RecipeGrid.tsx` | Recipe card grid with an empty-state message. |
| `src/components/RecipeDetail/RecipeDetail.tsx` | Modal detail view with servings scaling. |
| `src/components/RecipeForm/RecipeForm.tsx` | Add/edit modal form with validation. |

## Architecture

The app is a single-page, component-driven React app with no router and no external state library. `App` holds the source of truth (the recipes array via `useRecipes`) plus UI state (`filters`, `selectedId`, `formOpen`, `editing`), derives the filtered list, and passes data down through typed props. Domain logic lives in `src/utils`, shared types in `src/types.ts`, and each component owns a colocated CSS file. Styling uses BEM-style class names (`app__header`, `recipe-card__name`, `detail__stepper`).

```
src/
  main.tsx
  App.tsx
  app.css / index.css
  types.ts
  data/
    seed.ts
  hooks/
    useLocalStorageState.ts
    useRecipes.ts
  utils/
    ingredients.ts
    recipe.ts
  components/
    Filters/Filters.tsx
    RecipeGrid/RecipeGrid.tsx
    RecipeDetail/RecipeDetail.tsx
    RecipeForm/RecipeForm.tsx
```

## Docs

See [docs/BUILDING.md](docs/BUILDING.md) for a basics-to-advanced walkthrough of how this app is built.
