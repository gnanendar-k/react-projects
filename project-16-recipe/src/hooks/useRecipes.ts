import { useCallback } from 'react'
import { useLocalStorageState } from './useLocalStorageState'
import { SEED_RECIPES } from '../data/seed'
import type { Recipe } from '../types'

export interface RecipeInput {
  name: string
  description: string
  category: Recipe['category']
  difficulty: Recipe['difficulty']
  servings: number
  prepMinutes: number
  cookMinutes: number
  ingredients: Recipe['ingredients']
  steps: string[]
}

export function useRecipes() {
  const [recipes, setRecipes] = useLocalStorageState<Recipe[]>('recipes', SEED_RECIPES)

  const addRecipe = useCallback(
    (input: RecipeInput) => {
      const recipe: Recipe = {
        ...input,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      }
      setRecipes((current) => [...current, recipe])
      return recipe
    },
    [setRecipes],
  )

  const updateRecipe = useCallback(
    (recipeId: string, input: RecipeInput) => {
      setRecipes((current) =>
        current.map((recipe) =>
          recipe.id === recipeId ? { ...input, id: recipeId, createdAt: recipe.createdAt } : recipe,
        ),
      )
    },
    [setRecipes],
  )

  const removeRecipe = useCallback(
    (recipeId: string) => {
      setRecipes((current) => current.filter((recipe) => recipe.id !== recipeId))
    },
    [setRecipes],
  )

  return { recipes, addRecipe, updateRecipe, removeRecipe }
}
