import { DayPlan, ShoppingCategory } from "./types";

export function aggregateShoppingList(days: DayPlan[], checkedItemNames: Set<string>): ShoppingCategory[] {
  const categoriesMap: { [categoryName: string]: { [itemName: string]: { quantity: string; price: number; originalNames: string[] } } } = {};

  days.forEach((day) => {
    day.meals.forEach((meal) => {
      if (!meal.ingredients) return;
      meal.ingredients.forEach((ing) => {
        const cat = ing.category || "Dispensa";
        const name = ing.name.trim();
        if (!categoriesMap[cat]) {
          categoriesMap[cat] = {};
        }

        const key = name.toLowerCase();
        if (!categoriesMap[cat][key]) {
          categoriesMap[cat][key] = {
            quantity: ing.quantity,
            price: ing.estimatedPrice || 0,
            originalNames: [name]
          };
        } else {
          const existing = categoriesMap[cat][key];
          existing.price += ing.estimatedPrice || 0;
          
          // Try to sum quantities if they both end with 'g' or 'ml' or similar, otherwise just put "X + Y"
          const q1 = parseFloat(existing.quantity);
          const q2 = parseFloat(ing.quantity);
          const u1 = existing.quantity.replace(/[\d\s\.]/g, "");
          const u2 = ing.quantity.replace(/[\d\s\.]/g, "");
          if (!isNaN(q1) && !isNaN(q2) && u1 === u2) {
            existing.quantity = `${q1 + q2}${u1}`;
          } else {
            existing.quantity = `${existing.quantity} + ${ing.quantity}`;
          }
          if (!existing.originalNames.includes(name)) {
            existing.originalNames.push(name);
          }
        }
      });
    });
  });

  let idCounter = 1;
  const shoppingList: ShoppingCategory[] = Object.keys(categoriesMap).map((catName) => {
    const items = Object.keys(categoriesMap[catName]).map((key) => {
      const entry = categoriesMap[catName][key];
      const displayName = entry.originalNames[0];
      return {
        id: `shopping-item-${idCounter++}`,
        name: displayName,
        quantity: entry.quantity,
        estimatedPrice: Math.round(entry.price * 100) / 100,
        checked: checkedItemNames.has(key)
      };
    });
    return {
      category: catName,
      items
    };
  });

  return shoppingList;
}
