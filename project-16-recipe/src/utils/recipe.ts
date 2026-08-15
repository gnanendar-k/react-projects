import type { Recipe, RecipeFilters, SortId } from '../types'

export function recipeTotalMinutes(recipe: Recipe): number {
  return recipe.prepMinutes + recipe.cookMinutes
}

const SORTERS: Record<SortId, (a: Recipe, b: Recipe) => number> = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  name: (a, b) => a.name.localeCompare(b.name),
  quickest: (a, b) => recipeTotalMinutes(a) - recipeTotalMinutes(b),
}

export function filterRecipes(recipes: Recipe[], filters: RecipeFilters): Recipe[] {
  const query = filters.search.trim().toLowerCase()
  const matchesSearch = (recipe: Recipe): boolean => {
    if (query === '') return true
    if (recipe.name.toLowerCase().includes(query)) return true
    if (recipe.description.toLowerCase().includes(query)) return true
    return recipe.ingredients.some((ingredient) => ingredient.name.toLowerCase().includes(query))
  }

  const matchesCategory =
    filters.category === 'all'
      ? () => true
      : (recipe: Recipe) => recipe.category === filters.category

  return recipes.filter(matchesSearch).filter(matchesCategory).sort(SORTERS[filters.sort])
}
