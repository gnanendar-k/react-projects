import type { Ingredient } from '../types'

const FRACTION_BASES: Array<[number, string]> = [
  [1 / 3, '1/3'],
  [2 / 3, '2/3'],
  [1 / 4, '1/4'],
  [1 / 2, '1/2'],
  [3 / 4, '3/4'],
]

/** "2 cups flour", "1/2 tsp salt", "1.5 kg chicken", "2 eggs" -> structured ingredient. */
export function parseIngredientLine(line: string): Omit<Ingredient, 'id'> | null {
  const trimmed = line.trim()
  if (trimmed === '') return null

  const match = /^\s*((?:\d+\/\d+|\d+(?:\.\d+)?))\s*(.*?)\s*$/.exec(trimmed)
  if (!match) return null

  const amountText = match[1]
  const amount = amountText.includes('/')
    ? (() => {
        const [n, d] = amountText.split('/').map((part) => Number(part))
        return d !== 0 ? n / d : NaN
      })()
    : Number(amountText)
  if (!Number.isFinite(amount) || amount <= 0) return null

  const rest = match[2].replace(/\s+/g, ' ')
  if (rest === '') return null

  const [first, ...nameParts] = rest.split(' ')
  const name = nameParts.join(' ')
  if (name === '') return { name: first, amount, unit: '' }

  return { name, amount, unit: first.toLowerCase() }
}

export function parseIngredientLines(text: string): Omit<Ingredient, 'id'>[] {
  return text
    .split('\n')
    .map(parseIngredientLine)
    .filter((parsed): parsed is Omit<Ingredient, 'id'> => parsed !== null)
}

export function ingredientToLine(ingredient: Ingredient): string {
  const amount = formatAmountText(ingredient.amount)
  return [amount, ingredient.unit, ingredient.name].filter(Boolean).join(' ')
}

export function formatAmountText(amount: number): string {
  if (Number.isInteger(amount)) return String(amount)
  return String(Math.round(amount * 100) / 100)
}

/** Round a scaled amount to a friendly fraction ("1/2", "3/4") or a clean decimal. */
export function formatScaledAmount(amount: number, scale: number): string {
  const scaled = amount * scale
  if (Math.abs(scaled - Math.round(scaled)) < 0.01) return String(Math.round(scaled))
  const whole = Math.floor(scaled)
  const frac = scaled - whole
  for (const [value, label] of FRACTION_BASES) {
    if (Math.abs(frac - value) < 0.01) {
      return whole === 0 ? label : `${whole} ${label}`
    }
  }
  return String(Math.round(scaled * 100) / 100)
}

export function ingredientCount(ingredients: Ingredient[]): number {
  return ingredients.length
}
