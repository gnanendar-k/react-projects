import { useMemo, useState } from 'react'
import { CATEGORIES, DIFFICULTY_LABELS } from '../../data/seed'
import { ingredientToLine, parseIngredientLines } from '../../utils/ingredients'
import type { Recipe } from '../../types'
import type { Difficulty } from '../../types'
import type { RecipeInput } from '../../hooks/useRecipes'
import './recipe-form.css'

interface RecipeFormProps {
  initial: Recipe | null
  onSave: (input: RecipeInput) => void
  onCancel: () => void
}

const DIFFICULTIES = Object.keys(DIFFICULTY_LABELS) as Difficulty[]

function RecipeForm({ initial, onSave, onCancel }: RecipeFormProps) {
  const [name, setName] = useState(initial?.name ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [category, setCategory] = useState<Recipe['category']>(initial?.category ?? 'dinner')
  const [difficulty, setDifficulty] = useState<Difficulty>(initial?.difficulty ?? 'easy')
  const [servings, setServings] = useState(String(initial?.servings ?? 2))
  const [prepMinutes, setPrepMinutes] = useState(String(initial?.prepMinutes ?? 10))
  const [cookMinutes, setCookMinutes] = useState(String(initial?.cookMinutes ?? 20))
  const [ingredientsText, setIngredientsText] = useState(
    initial ? initial.ingredients.map(ingredientToLine).join('\n') : '',
  )
  const [stepsText, setStepsText] = useState(initial ? initial.steps.join('\n') : '')
  const [touched, setTouched] = useState(false)

  const parsedIngredients = useMemo(() => parseIngredientLines(ingredientsText), [ingredientsText])
  const ingredientLines = ingredientsText.split('\n').filter((line) => line.trim() !== '')
  const invalidIngredientLines = ingredientLines.length - parsedIngredients.length

  const nameError = name.trim() === ''
  const ingredientsError = ingredientLines.length > 0 && parsedIngredients.length === 0

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (nameError || ingredientsError) return

    onSave({
      name: name.trim(),
      description: description.trim(),
      category,
      difficulty,
      servings: Math.max(1, Math.floor(Number(servings) || 1)),
      prepMinutes: Math.max(0, Math.floor(Number(prepMinutes) || 0)),
      cookMinutes: Math.max(0, Math.floor(Number(cookMinutes) || 0)),
      ingredients: parsedIngredients.map((ingredient) => ({
        ...ingredient,
        id: crypto.randomUUID(),
      })),
      steps: stepsText.split('\n').map((line) => line.trim()).filter((line) => line !== ''),
    })
  }

  return (
    <div className="form-overlay" role="presentation" onClick={onCancel}>
      <form
        className="form"
        role="dialog"
        aria-modal="true"
        aria-label={initial ? 'Edit recipe' : 'New recipe'}
        onSubmit={handleSubmit}
        onClick={(event) => event.stopPropagation()}
      >
        <h2 className="form__title">{initial ? 'Edit recipe' : 'New recipe'}</h2>

        <label className="form__field">
          <span className="form__label">Name</span>
          <input
            className="form__input"
            value={name}
            placeholder="Fluffy Pancakes"
            onChange={(event) => setName(event.target.value)}
          />
          {touched && nameError && <span className="form__error">Name is required.</span>}
        </label>

        <label className="form__field">
          <span className="form__label">Description</span>
          <textarea
            className="form__input form__input--area"
            rows={2}
            value={description}
            placeholder="A short summary of the dish…"
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>

        <div className="form__row">
          <label className="form__field">
            <span className="form__label">Category</span>
            <select
              className="form__input"
              value={category}
              onChange={(event) => setCategory(event.target.value as Recipe['category'])}
            >
              {CATEGORIES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <label className="form__field">
            <span className="form__label">Difficulty</span>
            <select
              className="form__input"
              value={difficulty}
              onChange={(event) => setDifficulty(event.target.value as Difficulty)}
            >
              {DIFFICULTIES.map((item) => (
                <option key={item} value={item}>
                  {DIFFICULTY_LABELS[item]}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="form__row">
          <label className="form__field">
            <span className="form__label">Servings</span>
            <input
              className="form__input"
              type="number"
              min={1}
              step={1}
              value={servings}
              onChange={(event) => setServings(event.target.value)}
            />
          </label>
          <label className="form__field">
            <span className="form__label">Prep (min)</span>
            <input
              className="form__input"
              type="number"
              min={0}
              step={1}
              value={prepMinutes}
              onChange={(event) => setPrepMinutes(event.target.value)}
            />
          </label>
          <label className="form__field">
            <span className="form__label">Cook (min)</span>
            <input
              className="form__input"
              type="number"
              min={0}
              step={1}
              value={cookMinutes}
              onChange={(event) => setCookMinutes(event.target.value)}
            />
          </label>
        </div>

        <label className="form__field">
          <span className="form__label">
            Ingredients{parsedIngredients.length > 0 && ` (${parsedIngredients.length} read)`}
            {invalidIngredientLines > 0 && `, ${invalidIngredientLines} skipped`}
          </span>
          <textarea
            className="form__input form__input--area form__input--mono"
            rows={7}
            value={ingredientsText}
            placeholder={'2 cups flour\n1/2 tsp salt\n2 eggs'}
            onChange={(event) => setIngredientsText(event.target.value)}
          />
          <span className="form__hint">One ingredient per line, like "2 cups flour".</span>
          {touched && ingredientsError && (
            <span className="form__error">None of the ingredient lines could be read.</span>
          )}
        </label>

        <label className="form__field">
          <span className="form__label">Steps</span>
          <textarea
            className="form__input form__input--area"
            rows={6}
            value={stepsText}
            placeholder={'Whisk the dry ingredients.\nAdd the eggs and milk.\nCook until golden.'}
            onChange={(event) => setStepsText(event.target.value)}
          />
          <span className="form__hint">One step per line.</span>
        </label>

        <div className="form__actions">
          <button type="button" className="form__cancel" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="form__save">
            {initial ? 'Save changes' : 'Add recipe'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default RecipeForm
