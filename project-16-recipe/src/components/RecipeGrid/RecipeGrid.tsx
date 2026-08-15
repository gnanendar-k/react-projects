import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '../../data/seed'
import { ingredientCount } from '../../utils/ingredients'
import { recipeTotalMinutes } from '../../utils/recipe'
import type { Recipe } from '../../types'
import './recipe-grid.css'

interface RecipeGridProps {
  recipes: Recipe[]
  onSelect: (recipe: Recipe) => void
}

function RecipeCard({ recipe, onSelect }: { recipe: Recipe; onSelect: (recipe: Recipe) => void }) {
  return (
    <button
      type="button"
      className="recipe-card"
      onClick={() => onSelect(recipe)}
      aria-label={`Open ${recipe.name}`}
    >
      <div className="recipe-card__top">
        <span className={`recipe-card__badge recipe-card__badge--${recipe.category}`}>
          {CATEGORY_LABELS[recipe.category]}
        </span>
        <span className="recipe-card__difficulty">{DIFFICULTY_LABELS[recipe.difficulty]}</span>
      </div>

      <h3 className="recipe-card__name">{recipe.name}</h3>
      <p className="recipe-card__description">{recipe.description}</p>

      <div className="recipe-card__meta">
        <span>{recipeTotalMinutes(recipe)} min</span>
        <span>{ingredientCount(recipe.ingredients)} ingredients</span>
        <span>{recipe.servings} servings</span>
      </div>
    </button>
  )
}

function RecipeGrid({ recipes, onSelect }: RecipeGridProps) {
  if (recipes.length === 0) {
    return <p className="recipe-grid__empty">No recipes match your filters.</p>
  }

  return (
    <div className="recipe-grid">
      {recipes.map((recipe) => (
        <RecipeCard key={recipe.id} recipe={recipe} onSelect={onSelect} />
      ))}
    </div>
  )
}

export default RecipeGrid
