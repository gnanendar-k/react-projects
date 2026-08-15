export type CategoryId = 'breakfast' | 'lunch' | 'dinner' | 'dessert' | 'snack' | 'drink'

export type Difficulty = 'easy' | 'medium' | 'hard'

export interface Ingredient {
  id: string
  name: string
  amount: number
  unit: string
}

export interface Recipe {
  id: string
  name: string
  description: string
  category: CategoryId
  difficulty: Difficulty
  servings: number
  prepMinutes: number
  cookMinutes: number
  ingredients: Ingredient[]
  steps: string[]
  createdAt: string
}

export type SortId = 'newest' | 'name' | 'quickest'

export interface RecipeFilters {
  search: string
  category: CategoryId | 'all'
  sort: SortId
}
