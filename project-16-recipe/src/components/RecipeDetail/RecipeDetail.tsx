import { useEffect, useState } from 'react'
import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '../../data/seed'
import { formatScaledAmount, ingredientCount } from '../../utils/ingredients'
import { recipeTotalMinutes } from '../../utils/recipe'
import type { Recipe } from '../../types'
import './recipe-detail.css'

interface RecipeDetailProps {
  recipe: Recipe
  onEdit: (recipe: Recipe) => void
  onDelete: (recipeId: string) => void
  onClose: () => void
}

function RecipeDetail({ recipe, onEdit, onDelete, onClose }: RecipeDetailProps) {
  const [servings, setServings] = useState(recipe.servings)
  const scale = servings / recipe.servings

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div className="detail-overlay" role="presentation" onClick={onClose}>
      <div
        className="detail"
        role="dialog"
        aria-modal="true"
        aria-label={recipe.name}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="detail__header">
          <div>
            <span className={`recipe-card__badge recipe-card__badge--${recipe.category}`}>
              {CATEGORY_LABELS[recipe.category]}
            </span>
            <h2 className="detail__name">{recipe.name}</h2>
            <p className="detail__description">{recipe.description}</p>
          </div>
          <button type="button" className="detail__close" aria-label="Close" onClick={onClose}>
            ✕
          </button>
        </header>

        <div className="detail__meta">
          <span>{DIFFICULTY_LABELS[recipe.difficulty]}</span>
          <span>{recipeTotalMinutes(recipe)} min total</span>
          <span>{recipe.prepMinutes} prep</span>
          <span>{ingredientCount(recipe.ingredients)} ingredients</span>
        </div>

        <div className="detail__servings">
          <span className="detail__servings-label">Servings</span>
          <div className="detail__stepper">
            <button
              type="button"
              aria-label="Fewer servings"
              disabled={servings <= 1}
              onClick={() => setServings((value) => Math.max(1, value - 1))}
            >
              −
            </button>
            <span className="detail__stepper-value">{servings}</span>
            <button
              type="button"
              aria-label="More servings"
              onClick={() => setServings((value) => value + 1)}
            >
              +
            </button>
          </div>
        </div>

        <div className="detail__body">
          <section className="detail__section">
            <h3 className="detail__section-title">Ingredients</h3>
            {scale !== 1 && (
              <p className="detail__scale-note">Scaled from {recipe.servings} servings</p>
            )}
            <ul className="detail__ingredients">
              {recipe.ingredients.map((ingredient) => (
                <li key={ingredient.id}>
                  <span className="detail__amount">{formatScaledAmount(ingredient.amount, scale)}</span>
                  {ingredient.unit && <span className="detail__unit">{ingredient.unit}</span>}
                  <span className="detail__ingredient-name">{ingredient.name}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="detail__section">
            <h3 className="detail__section-title">Steps</h3>
            <ol className="detail__steps">
              {recipe.steps.map((step, index) => (
                <li key={`${index}-${step}`}>{step}</li>
              ))}
            </ol>
          </section>
        </div>

        <footer className="detail__footer">
          <button type="button" className="detail__edit" onClick={() => onEdit(recipe)}>
            Edit
          </button>
          <button type="button" className="detail__delete" onClick={() => onDelete(recipe.id)}>
            Delete
          </button>
        </footer>
      </div>
    </div>
  )
}

export default RecipeDetail
