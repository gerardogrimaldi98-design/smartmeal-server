export interface MealIngredient {
  name: string;
  quantity: string;
  category: string;
  estimatedPrice: number;
}

export interface Meal {
  id: string;
  type: string;
  recipeName: string;
  description: string;
  prepTime: string;
  calories: number;
  ingredients: MealIngredient[];
  instructions: string;
  variants: string[];
}

export interface DayPlan {
  dayNumber: number;
  meals: Meal[];
}

export interface ShoppingItem {
  id: string;
  name: string;
  quantity: string;
  estimatedPrice: number;
  checked?: boolean;
}

export interface ShoppingCategory {
  category: string;
  items: ShoppingItem[];
}

export interface MealPlan {
  id: string;
  createdAt: string;
  duration: number;
  budget: number;
  mealFrequency: number;
  preferences: string;
  restrictions: string;
  days: DayPlan[];
  shoppingList: ShoppingCategory[];
  totalEstimatedCost: number;
  budgetInsight: string;
}
