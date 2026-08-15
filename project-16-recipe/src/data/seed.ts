import type { CategoryId, Difficulty, Recipe } from '../types'

export const CATEGORIES: Array<{ id: CategoryId; label: string }> = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'dessert', label: 'Dessert' },
  { id: 'snack', label: 'Snack' },
  { id: 'drink', label: 'Drink' },
]

export const CATEGORY_LABELS: Record<CategoryId, string> = Object.fromEntries(
  CATEGORIES.map((category) => [category.id, category.label]),
) as Record<CategoryId, string>

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
}

function seedRecipe(
  recipe: Omit<Recipe, 'id' | 'createdAt'>,
  createdDaysAgo: number,
): Recipe {
  return {
    ...recipe,
    id: crypto.randomUUID(),
    createdAt: new Date(Date.now() - createdDaysAgo * 86_400_000).toISOString(),
  }
}

export const SEED_RECIPES: Recipe[] = [
  seedRecipe(
    {
      name: 'Fluffy Pancakes',
      description: 'Light and airy pancakes that stack tall with crispy edges.',
      category: 'breakfast',
      difficulty: 'easy',
      servings: 4,
      prepMinutes: 10,
      cookMinutes: 15,
      ingredients: [
        { id: 'i-flour', name: 'flour', amount: 2, unit: 'cups' },
        { id: 'i-sugar', name: 'sugar', amount: 2, unit: 'tbsp' },
        { id: 'i-baking', name: 'baking powder', amount: 1, unit: 'tsp' },
        { id: 'i-salt', name: 'salt', amount: 1 / 2, unit: 'tsp' },
        { id: 'i-eggs', name: 'eggs', amount: 2, unit: '' },
        { id: 'i-milk', name: 'milk', amount: 1.5, unit: 'cups' },
        { id: 'i-butter', name: 'melted butter', amount: 3, unit: 'tbsp' },
      ],
      steps: [
        'Whisk the flour, sugar, baking powder, and salt in a large bowl.',
        'In another bowl, beat the eggs, then whisk in the milk and melted butter.',
        'Pour the wet mix into the dry and stir until just combined; a few lumps are fine.',
        'Cook on a buttered griddle over medium heat until bubbles form, then flip.',
        'Serve warm with syrup.',
      ],
    },
    1,
  ),
  seedRecipe(
    {
      name: 'One-Pan Lemon Chicken',
      description: 'Juicy chicken thighs with lemon, garlic, and rosemary from a single skillet.',
      category: 'dinner',
      difficulty: 'medium',
      servings: 4,
      prepMinutes: 15,
      cookMinutes: 30,
      ingredients: [
        { id: 'i-chicken', name: 'chicken thighs, bone-in', amount: 8, unit: '' },
        { id: 'i-lemon', name: 'lemons, sliced', amount: 2, unit: '' },
        { id: 'i-garlic', name: 'garlic cloves, smashed', amount: 6, unit: '' },
        { id: 'i-rosemary', name: 'fresh rosemary sprigs', amount: 3, unit: '' },
        { id: 'i-olive', name: 'olive oil', amount: 2, unit: 'tbsp' },
        { id: 'i-broth', name: 'chicken broth', amount: 1 / 2, unit: 'cup' },
      ],
      steps: [
        'Season the chicken with salt and pepper on both sides.',
        'Heat the oil in a large skillet and brown the chicken skin-side down, 5 minutes.',
        'Flip the chicken and add the lemon slices, garlic, and rosemary.',
        'Pour in the broth, cover, and simmer until the chicken is cooked through, 25 minutes.',
        'Spoon the pan juices over the chicken before serving.',
      ],
    },
    2,
  ),
  seedRecipe(
    {
      name: 'Greek Salad',
      description: 'Crisp vegetables, briny olives, and feta tossed in oregano vinaigrette.',
      category: 'lunch',
      difficulty: 'easy',
      servings: 2,
      prepMinutes: 10,
      cookMinutes: 0,
      ingredients: [
        { id: 'i-cucumber', name: 'cucumber, diced', amount: 1, unit: '' },
        { id: 'i-tomato', name: 'tomatoes, chopped', amount: 2, unit: '' },
        { id: 'i-onion', name: 'red onion, thinly sliced', amount: 1 / 4, unit: 'cup' },
        { id: 'i-olives', name: 'kalamata olives', amount: 1 / 2, unit: 'cup' },
        { id: 'i-feta', name: 'feta, cubed', amount: 120, unit: 'g' },
        { id: 'i-oil', name: 'olive oil', amount: 3, unit: 'tbsp' },
        { id: 'i-vinegar', name: 'red wine vinegar', amount: 1, unit: 'tbsp' },
        { id: 'i-oregano', name: 'dried oregano', amount: 1, unit: 'tsp' },
      ],
      steps: [
        'Combine the cucumber, tomatoes, onion, and olives in a bowl.',
        'Whisk the oil, vinegar, and oregano, then pour over the vegetables.',
        'Fold in the feta and serve immediately.',
      ],
    },
    3,
  ),
  seedRecipe(
    {
      name: 'Chocolate Chip Cookies',
      description: 'Golden edges, chewy centers, and plenty of chocolate in every bite.',
      category: 'dessert',
      difficulty: 'medium',
      servings: 24,
      prepMinutes: 20,
      cookMinutes: 12,
      ingredients: [
        { id: 'i-butter2', name: 'softened butter', amount: 1, unit: 'cup' },
        { id: 'i-brown', name: 'brown sugar', amount: 1, unit: 'cup' },
        { id: 'i-white', name: 'white sugar', amount: 1 / 2, unit: 'cup' },
        { id: 'i-eggs2', name: 'eggs', amount: 2, unit: '' },
        { id: 'i-vanilla', name: 'vanilla extract', amount: 2, unit: 'tsp' },
        { id: 'i-flour2', name: 'flour', amount: 2.5, unit: 'cups' },
        { id: 'i-soda', name: 'baking soda', amount: 1, unit: 'tsp' },
        { id: 'i-chips', name: 'chocolate chips', amount: 2, unit: 'cups' },
      ],
      steps: [
        'Cream the butter with both sugars until light and fluffy.',
        'Beat in the eggs one at a time, then the vanilla.',
        'Fold in the flour and baking soda, then stir in the chocolate chips.',
        'Scoop rounded tablespoons onto lined trays and bake at 180C for 12 minutes.',
        'Rest on the tray for 5 minutes before moving to a rack.',
      ],
    },
    4,
  ),
  seedRecipe(
    {
      name: 'Guacamole',
      description: 'Creamy avocado mashed with lime, cilantro, and a little heat.',
      category: 'snack',
      difficulty: 'easy',
      servings: 4,
      prepMinutes: 10,
      cookMinutes: 0,
      ingredients: [
        { id: 'i-avocado', name: 'ripe avocados', amount: 3, unit: '' },
        { id: 'i-lime', name: 'lime juice', amount: 2, unit: 'tbsp' },
        { id: 'i-onion2', name: 'red onion, minced', amount: 1 / 4, unit: 'cup' },
        { id: 'i-cilantro', name: 'cilantro, chopped', amount: 1 / 4, unit: 'cup' },
        { id: 'i-jalapeno', name: 'jalapeno, seeded and minced', amount: 1, unit: '' },
        { id: 'i-salt2', name: 'salt', amount: 1 / 2, unit: 'tsp' },
      ],
      steps: [
        'Halve and pit the avocados, then scoop the flesh into a bowl.',
        'Mash to your preferred consistency with a fork.',
        'Stir in the lime juice, onion, cilantro, jalapeno, and salt.',
        'Taste and adjust seasoning, then serve with tortilla chips.',
      ],
    },
    5,
  ),
  seedRecipe(
    {
      name: 'Slow-Cooked Beef Chili',
      description: 'Deep, smoky chili that gets better the longer it simmers.',
      category: 'dinner',
      difficulty: 'hard',
      servings: 6,
      prepMinutes: 20,
      cookMinutes: 120,
      ingredients: [
        { id: 'i-beef', name: 'ground beef', amount: 1, unit: 'kg' },
        { id: 'i-onion3', name: 'onion, diced', amount: 1, unit: '' },
        { id: 'i-bell', name: 'bell peppers, diced', amount: 2, unit: '' },
        { id: 'i-beans', name: 'kidney beans, drained', amount: 2, unit: 'cups' },
        { id: 'i-tomato2', name: 'crushed tomatoes', amount: 400, unit: 'g' },
        { id: 'i-chili-powder', name: 'chili powder', amount: 2, unit: 'tbsp' },
        { id: 'i-cumin', name: 'ground cumin', amount: 1, unit: 'tbsp' },
        { id: 'i-cocoa', name: 'cocoa powder', amount: 1, unit: 'tsp' },
      ],
      steps: [
        'Brown the beef in a heavy pot, then set it aside.',
        'Saute the onion and peppers until softened, about 8 minutes.',
        'Return the beef, add the spices, and toast for 1 minute.',
        'Add the tomatoes and beans, then simmer covered for 2 hours.',
        'Uncover and cook 30 minutes more to thicken before serving.',
      ],
    },
    6,
  ),
  seedRecipe(
    {
      name: 'Iced Matcha Latte',
      description: 'Creamy iced matcha with a smooth, grassy finish.',
      category: 'drink',
      difficulty: 'easy',
      servings: 1,
      prepMinutes: 5,
      cookMinutes: 0,
      ingredients: [
        { id: 'i-matcha', name: 'matcha powder', amount: 1, unit: 'tsp' },
        { id: 'i-hot-water', name: 'hot water', amount: 2, unit: 'tbsp' },
        { id: 'i-milk2', name: 'milk', amount: 1, unit: 'cup' },
        { id: 'i-ice', name: 'ice cubes', amount: 1, unit: 'cup' },
      ],
      steps: [
        'Whisk the matcha with the hot water until fully dissolved.',
        'Fill a glass with ice and pour in the milk.',
        'Top with the matcha mixture and stir before drinking.',
      ],
    },
    7,
  ),
  seedRecipe(
    {
      name: 'Overnight Oats',
      description: 'No-cook oats soaked in milk with berries and a hint of cinnamon.',
      category: 'breakfast',
      difficulty: 'easy',
      servings: 1,
      prepMinutes: 5,
      cookMinutes: 0,
      ingredients: [
        { id: 'i-oats', name: 'rolled oats', amount: 1 / 2, unit: 'cup' },
        { id: 'i-milk3', name: 'milk', amount: 2 / 3, unit: 'cup' },
        { id: 'i-yogurt', name: 'greek yogurt', amount: 1 / 4, unit: 'cup' },
        { id: 'i-berries', name: 'mixed berries', amount: 1 / 2, unit: 'cup' },
        { id: 'i-cinnamon', name: 'ground cinnamon', amount: 1 / 2, unit: 'tsp' },
        { id: 'i-honey', name: 'honey', amount: 1, unit: 'tbsp' },
      ],
      steps: [
        'Combine the oats, milk, yogurt, cinnamon, and honey in a jar.',
        'Stir well, cover, and refrigerate overnight.',
        'Top with the berries and eat cold.',
      ],
    },
    8,
  ),
]
