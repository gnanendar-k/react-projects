import { useState } from 'react'
import { useCallback } from 'react'
import './create-poll-form.css'

interface CreatePollFormProps {
  onCancel: () => void
  onCreate: (question: string, optionTexts: string[], closesAt: string | null) => void
}

const MAX_OPTIONS = 8
const MIN_OPTIONS = 2

const DURATION_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '5', label: '5 minutes' },
  { value: '30', label: '30 minutes' },
  { value: '60', label: '1 hour' },
  { value: '1440', label: '24 hours' },
  { value: '0', label: 'Until I close it' },
]

function CreatePollForm({ onCancel, onCreate }: CreatePollFormProps) {
  const [question, setQuestion] = useState('')
  const [options, setOptions] = useState<string[]>(['', ''])
  const [duration, setDuration] = useState('60')
  const [touched, setTouched] = useState(false)

  const validOptions = options.map((text) => text.trim()).filter((text) => text !== '')
  const questionError = question.trim() === ''
  const optionsError = validOptions.length < MIN_OPTIONS
  const canAddOption = options.length < MAX_OPTIONS

  const updateOption = useCallback((index: number, value: string) => {
    setOptions((current) => current.map((text, i) => (i === index ? value : text)))
  }, [])

  const removeOption = useCallback(
    (index: number) => {
      if (options.length <= MIN_OPTIONS) return
      setOptions((current) => current.filter((_, i) => i !== index))
    },
    [options.length],
  )

  const addOption = useCallback(() => {
    if (options.length >= MAX_OPTIONS) return
    setOptions((current) => [...current, ''])
  }, [options.length])

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (questionError || optionsError) return

    const minutes = Number(duration)
    const closesAt = minutes === 0 ? null : new Date(Date.now() + minutes * 60_000).toISOString()
    onCreate(question, options, closesAt)
  }

  return (
    <div className="poll-form-overlay" role="presentation" onClick={onCancel}>
      <form
        className="poll-form"
        role="dialog"
        aria-modal="true"
        aria-label="Create poll"
        onSubmit={handleSubmit}
        onClick={(event) => event.stopPropagation()}
      >
        <h2 className="poll-form__title">Create a poll</h2>

        <label className="poll-form__field">
          <span className="poll-form__label">Question</span>
          <input
            className="poll-form__input"
            value={question}
            placeholder="Where should we order lunch?"
            onChange={(event) => setQuestion(event.target.value)}
          />
          {touched && questionError && <span className="poll-form__error">Question is required.</span>}
        </label>

        <div className="poll-form__field">
          <span className="poll-form__label">Options</span>
          {options.map((text, index) => (
            <div key={index} className="poll-form__option-row">
              <input
                className="poll-form__input"
                value={text}
                placeholder={`Option ${index + 1}`}
                aria-label={`Option ${index + 1}`}
                onChange={(event) => updateOption(index, event.target.value)}
              />
              <button
                type="button"
                className="poll-form__remove"
                aria-label={`Remove option ${index + 1}`}
                disabled={options.length <= MIN_OPTIONS}
                onClick={() => removeOption(index)}
              >
                ✕
              </button>
            </div>
          ))}
          {touched && optionsError && (
            <span className="poll-form__error">Add at least {MIN_OPTIONS} options.</span>
          )}
          <button
            type="button"
            className="poll-form__add"
            disabled={!canAddOption}
            onClick={addOption}
          >
            {canAddOption ? '+ Add option' : `Maximum ${MAX_OPTIONS} options`}
          </button>
        </div>

        <label className="poll-form__field">
          <span className="poll-form__label">Close the poll</span>
          <select
            className="poll-form__input"
            value={duration}
            onChange={(event) => setDuration(event.target.value)}
          >
            {DURATION_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <div className="poll-form__actions">
          <button type="button" className="poll-form__cancel" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="poll-form__create">
            Create poll
          </button>
        </div>
      </form>
    </div>
  )
}

export default CreatePollForm
