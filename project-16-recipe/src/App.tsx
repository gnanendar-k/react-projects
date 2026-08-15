import { useCallback, useState } from 'react'
import { useRecipes } from './hooks/useRecipes'
import type { RecipeInput } from './hooks/useRecipes'
import { filterRecipes } from './utils/recipe'
import type { Recipe, RecipeFilters } from './types'
import Filters from './components/Filters/Filters'
import RecipeGrid from './components/RecipeGrid/RecipeGrid'
import RecipeDetail from './components/RecipeDetail/RecipeDetail'
import RecipeForm from './components/RecipeForm/RecipeForm'
import './app.css'

const DEFAULT_FILTERS: RecipeFilters = { search: '', category: 'all', sort: 'newest' }

function App() {
  const { recipes, addRecipe, updateRecipe, removeRecipe } = useRecipes()
  const [filters, setFilters] = useState<RecipeFilters>(DEFAULT_FILTERS)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Recipe | null>(null)

  const filtered = filterRecipes(recipes, filters)
  const selected = selectedId ? (recipes.find((recipe) => recipe.id === selectedId) ?? null) : null

  const openNew = useCallback(() => {
    setEditing(null)
    setFormOpen(true)
  }, [])

  const openEdit = useCallback((recipe: Recipe) => {
    setEditing(recipe)
    setFormOpen(true)
  }, [])

  const closeForm = useCallback(() => {
    setFormOpen(false)
    setEditing(null)
  }, [])

  const handleSave = useCallback(
    (input: RecipeInput) => {
      if (editing) {
        updateRecipe(editing.id, input)
      } else {
        addRecipe(input)
      }
      closeForm()
    },
    [editing, addRecipe, updateRecipe, closeForm],
  )

  const handleDelete = useCallback(
    (recipeId: string) => {
      removeRecipe(recipeId)
      if (selectedId === recipeId) setSelectedId(null)
    },
    [removeRecipe, selectedId],
  )

  return (
    <div className="app">
      <header className="app__header">
        <span className="app__brand">Recipe Book</span>
        <span className="app__count">
          {filtered.length} of {recipes.length} recipes
        </span>
      </header>

      <div className="app__body">
        <Filters filters={filters} onChange={setFilters} onNewRecipe={openNew} />

        <main className="app__main">
          <RecipeGrid
            recipes={filtered}
            onSelect={(recipe) => setSelectedId(recipe.id)}
          />
        </main>
      </div>

      {selected && (
        <RecipeDetail
          recipe={selected}
          onEdit={openEdit}
          onDelete={handleDelete}
          onClose={() => setSelectedId(null)}
        />
      )}

      {formOpen && (
        <RecipeForm
          key={editing?.id ?? 'new'}
          initial={editing}
          onSave={handleSave}
          onCancel={closeForm}
        />
      )}
    </div>
  )
}

export default App
