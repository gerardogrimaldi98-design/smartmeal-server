import React, { useState, useEffect } from "react";
import { 
  X, 
  Plus, 
  Trash2, 
  RotateCcw, 
  Sparkles, 
  Check, 
  Edit2, 
  Flame, 
  Clock, 
  BookOpen, 
  AlertTriangle,
  Shuffle,
  ChevronDown,
  ChefHat,
  ShoppingBag
} from "lucide-react";
import { Meal, MealIngredient } from "../types";
import { RECIPES_POOL } from "../recipesPool";
import { motion, AnimatePresence } from "motion/react";

interface MealDetailModalProps {
  meal: Meal;
  dayNumber: number;
  allMealsInDay: Meal[];
  allMealsInPlan: Meal[];
  maxBudget: number;
  totalEstimatedCost: number;
  onClose: () => void;
  onUpdate: (updatedMeal: Meal) => void;
}

export default function MealDetailModal({
  meal,
  dayNumber,
  allMealsInDay,
  allMealsInPlan,
  maxBudget,
  totalEstimatedCost,
  onClose,
  onUpdate
}: MealDetailModalProps) {
  // Local state of the meal being edited
  const [editedMeal, setEditedMeal] = useState<Meal>({ ...meal });
  const [showManualSelection, setShowManualSelection] = useState<boolean>(false);

  // Form state for adding a new ingredient
  const [newIngName, setNewIngName] = useState("");
  const [newIngQty, setNewIngQty] = useState("");
  const [newIngCat, setNewIngCat] = useState("Dispensa");
  const [newIngPrice, setNewIngPrice] = useState("1.00");

  // Inline editing state for an ingredient
  const [editingIngIndex, setEditingIngIndex] = useState<number | null>(null);
  const [editIngName, setEditIngName] = useState("");
  const [editIngQty, setEditIngQty] = useState("");
  const [editIngCat, setEditIngCat] = useState("");
  const [editIngPrice, setEditIngPrice] = useState("");

  // Sync state if meal prop changes
  useEffect(() => {
    setEditedMeal({ ...meal });
  }, [meal]);

  // Handle adding an ingredient
  const handleAddIngredient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIngName.trim() || !newIngQty.trim()) return;

    const priceNum = parseFloat(newIngPrice) || 0;
    const newIngredient: MealIngredient = {
      name: newIngName.trim(),
      quantity: newIngQty.trim(),
      category: newIngCat,
      estimatedPrice: Math.round(priceNum * 100) / 100
    };

    const updatedIngredients = [...(editedMeal.ingredients || []), newIngredient];
    const updatedMeal = {
      ...editedMeal,
      ingredients: updatedIngredients,
      // Recalculate calories slightly if ingredients change
      calories: editedMeal.calories + 30
    };

    setEditedMeal(updatedMeal);
    onUpdate(updatedMeal);

    // Reset inputs
    setNewIngName("");
    setNewIngQty("");
    setNewIngPrice("1.00");
  };

  // Handle removing an ingredient
  const handleRemoveIngredient = (indexToRemove: number) => {
    const ingredientToRemove = editedMeal.ingredients[indexToRemove];
    const updatedIngredients = editedMeal.ingredients.filter((_, idx) => idx !== indexToRemove);
    const updatedMeal = {
      ...editedMeal,
      ingredients: updatedIngredients,
      calories: Math.max(50, editedMeal.calories - 40)
    };
    setEditedMeal(updatedMeal);
    onUpdate(updatedMeal);
  };

  // Start inline editing an ingredient
  const startEditingIngredient = (index: number) => {
    const ing = editedMeal.ingredients[index];
    setEditingIngIndex(index);
    setEditIngName(ing.name);
    setEditIngQty(ing.quantity);
    setEditIngCat(ing.category || "Dispensa");
    setEditIngPrice(String(ing.estimatedPrice || 0));
  };

  // Save inline editing
  const saveEditingIngredient = () => {
    if (editingIngIndex === null) return;
    if (!editIngName.trim() || !editIngQty.trim()) return;

    const updatedIngredients = [...editedMeal.ingredients];
    updatedIngredients[editingIngIndex] = {
      name: editIngName.trim(),
      quantity: editIngQty.trim(),
      category: editIngCat,
      estimatedPrice: Math.round((parseFloat(editIngPrice) || 0) * 100) / 100
    };

    const updatedMeal = {
      ...editedMeal,
      ingredients: updatedIngredients
    };

    setEditedMeal(updatedMeal);
    onUpdate(updatedMeal);
    setEditingIngIndex(null);
  };

  // Apply a recipe variant intelligently
  const handleApplyVariant = (variant: string) => {
    let updatedMeal = { ...editedMeal };
    const lowercaseVariant = variant.toLowerCase();

    // Smart logic to rewrite name or swap key ingredients
    if (lowercaseVariant.includes("tofu") && lowercaseVariant.includes("pollo")) {
      updatedMeal.recipeName = updatedMeal.recipeName.replace(/pollo/i, "Tofu");
      updatedMeal.description = updatedMeal.description.replace(/pollo/i, "tofu");
      // Swap ingredient
      updatedMeal.ingredients = updatedMeal.ingredients.map(ing => {
        if (ing.name.toLowerCase().includes("pollo")) {
          return { ...ing, name: "Tofu solido", quantity: "150g", estimatedPrice: 1.20 };
        }
        return ing;
      });
    } else if (lowercaseVariant.includes("integrale")) {
      updatedMeal.recipeName = `Versione Integrale: ${updatedMeal.recipeName}`;
      updatedMeal.ingredients = updatedMeal.ingredients.map(ing => {
        if (ing.name.toLowerCase().includes("pasta") || ing.name.toLowerCase().includes("pane") || ing.name.toLowerCase().includes("piadina")) {
          return { ...ing, name: `Pane/Pasta Integrale`, estimatedPrice: ing.estimatedPrice + 0.10 };
        }
        return ing;
      });
    } else if (lowercaseVariant.includes("zucchine")) {
      // Add zucchini if not present
      const hasZucchini = updatedMeal.ingredients.some(ing => ing.name.toLowerCase().includes("zucchine"));
      if (!hasZucchini) {
        updatedMeal.ingredients = [
          ...updatedMeal.ingredients,
          { name: "Zucchine fresche", quantity: "100g", category: "Ortofrutta", estimatedPrice: 0.30 }
        ];
      }
    } else if (lowercaseVariant.includes("cioccolato")) {
      updatedMeal.ingredients = [
        ...updatedMeal.ingredients,
        { name: "Gocce di cioccolato fondente", quantity: "15g", category: "Dispensa", estimatedPrice: 0.40 }
      ];
    } else if (lowercaseVariant.includes("vegetariana") || lowercaseVariant.includes("vegetale")) {
      // Remove meat/fish ingredients
      updatedMeal.ingredients = updatedMeal.ingredients.filter(ing => 
        !ing.name.toLowerCase().includes("pollo") && 
        !ing.name.toLowerCase().includes("salmone") && 
        !ing.name.toLowerCase().includes("prosciutto") &&
        !ing.name.toLowerCase().includes("carne")
      );
      // Add egg or tofu
      updatedMeal.ingredients.push({
        name: "Tofu biologico",
        quantity: "120g",
        category: "Dispensa",
        estimatedPrice: 1.10
      });
      updatedMeal.recipeName = `${updatedMeal.recipeName} (Veggie)`;
    }

    // Append variant to description just in case to document customization
    updatedMeal.description = `${updatedMeal.description} (${variant})`;
    
    setEditedMeal(updatedMeal);
    onUpdate(updatedMeal);
  };

  // Smart Random Replacement Logic
  const handleRandomReplace = () => {
    const mealType = meal.type; // Colazione, Pranzo, Cena, Merenda
    
    // Filter recipes pool by meal type
    let pool = RECIPES_POOL.filter(r => r.type.toLowerCase() === mealType.toLowerCase());
    if (pool.length === 0) {
      // Fallback: search for lunches if dinner, or vice-versa
      if (mealType.toLowerCase() === "cena" || mealType.toLowerCase() === "pranzo") {
        pool = RECIPES_POOL.filter(r => r.type.toLowerCase() === "pranzo" || r.type.toLowerCase() === "cena");
      }
    }

    // Rule 1: Avoid duplicate recipes on the same day
    const otherMealNamesToday = allMealsInDay
      .filter(m => m.id !== meal.id)
      .map(m => m.recipeName.toLowerCase());

    pool = pool.filter(r => !otherMealNamesToday.includes(r.recipeName.toLowerCase()));

    // Rule 2: If lunch today has pasta/rice, cena replacement shouldn't have pasta/rice
    const hasPastaOrRiceToday = allMealsInDay.some(m => {
      if (m.id === meal.id) return false;
      const name = m.recipeName.toLowerCase();
      return name.includes("pasta") || name.includes("riso") || name.includes("gnocchi") || name.includes("spaghetti");
    });

    if (hasPastaOrRiceToday) {
      pool = pool.filter(r => {
        const name = r.recipeName.toLowerCase();
        return !(name.includes("pasta") || name.includes("riso") || name.includes("gnocchi") || name.includes("spaghetti"));
      });
    }

    // Rule 3: Avoid exact duplicate recipes that are already used on other days if possible
    const allOtherMealNames = allMealsInPlan
      .filter(m => m.id !== meal.id)
      .map(m => m.recipeName.toLowerCase());

    let finalPool = pool.filter(r => !allOtherMealNames.includes(r.recipeName.toLowerCase()));
    
    // If we filtered out too much, fall back to the initial pool
    if (finalPool.length === 0) {
      finalPool = pool;
    }

    if (finalPool.length === 0) {
      alert("Nessun piatto alternativo disponibile coerente con i vincoli del giorno.");
      return;
    }

    // Pick a random recipe
    const randomIndex = Math.floor(Math.random() * finalPool.length);
    const chosenRecipe = finalPool[randomIndex];

    // Inject unique ID
    const newMealWithId: Meal = {
      ...chosenRecipe,
      id: meal.id,
      type: meal.type // keep the original meal slot type
    };

    setEditedMeal(newMealWithId);
    onUpdate(newMealWithId);
    setShowManualSelection(false);
  };

  // Manual replacement selection
  const handleManualSelect = (recipe: Omit<Meal, "id">) => {
    const newMealWithId: Meal = {
      ...recipe,
      id: meal.id,
      type: meal.type
    };
    setEditedMeal(newMealWithId);
    onUpdate(newMealWithId);
    setShowManualSelection(false);
  };

  // Calculate local ingredient total price
  const mealIngredientsCost = editedMeal.ingredients?.reduce((sum, ing) => sum + (ing.estimatedPrice || 0), 0) || 0;

  // Budget validation check
  // Since modifying meal ingredients updates the shopping list, let's look at the delta of cost
  const originalMealCost = meal.ingredients?.reduce((sum, ing) => sum + (ing.estimatedPrice || 0), 0) || 0;
  const currentTotalEstimatedCostWithDelta = totalEstimatedCost - originalMealCost + mealIngredientsCost;
  const isOverBudget = currentTotalEstimatedCostWithDelta > maxBudget;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-md overflow-y-auto">
      {/* Modal Card */}
      <div className="bg-[#121214] border border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col shadow-2xl animate-scale-up">
        
        {/* Header */}
        <div className="p-5 border-b border-zinc-800 flex items-start justify-between bg-[#0a0a0c]">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 bg-zinc-900 border border-zinc-850 rounded text-[10px] font-bold text-blue-400 uppercase tracking-wider">
                Giorno {dayNumber} • {editedMeal.type}
              </span>
              <span className="flex items-center gap-1 text-[10px] text-rose-400 font-bold bg-rose-950/30 border border-rose-900/30 px-1.5 rounded">
                <Flame className="w-3 h-3" /> {editedMeal.calories} kcal
              </span>
              <span className="flex items-center gap-1 text-[10px] text-zinc-400 font-bold bg-zinc-900/60 border border-zinc-800 px-1.5 rounded">
                <Clock className="w-3 h-3" /> {editedMeal.prepTime}
              </span>
            </div>
            <h2 className="text-lg font-extrabold text-zinc-100 flex items-center gap-2 mt-1">
              <ChefHat className="w-5 h-5 text-blue-500" />
              {editedMeal.recipeName}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-zinc-900 text-zinc-400 hover:text-zinc-100 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body Content */}
        <div className="p-6 space-y-6 flex-1 overflow-y-auto">
          
          {/* Summary Block */}
          <div className="space-y-2">
            <h4 className="text-xs uppercase tracking-wider font-extrabold text-zinc-500">Descrizione</h4>
            <p className="text-xs text-zinc-300 leading-relaxed font-medium bg-[#0a0a0c] p-3.5 rounded-xl border border-zinc-850">
              {editedMeal.description}
            </p>
          </div>

          {/* Cooking Instructions */}
          {editedMeal.instructions && (
            <div className="space-y-2">
              <h4 className="text-xs uppercase tracking-wider font-extrabold text-zinc-500 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-blue-400" /> Istruzioni di Preparazione
              </h4>
              <p className="text-xs text-zinc-300 leading-relaxed font-medium bg-[#0a0a0c] p-3.5 rounded-xl border border-zinc-850">
                {editedMeal.instructions}
              </p>
            </div>
          )}

          {/* Dynamic Budget Feedback Widget */}
          <div className={`p-3 rounded-xl border flex items-center gap-2.5 ${
            isOverBudget 
              ? "bg-rose-950/20 border-rose-900/30 text-rose-300" 
              : "bg-blue-950/10 border-blue-900/20 text-blue-300"
          }`}>
            <AlertTriangle className={`w-4.5 h-4.5 shrink-0 ${isOverBudget ? "text-rose-500 animate-pulse" : "text-blue-400"}`} />
            <div className="text-xs font-semibold">
              {isOverBudget ? (
                <span>
                  <strong>Attenzione:</strong> Le modifiche portano la spesa stimata totale a <strong>€{currentTotalEstimatedCostWithDelta.toFixed(2)}</strong>, superando il budget massimo di €{maxBudget.toFixed(2)}.
                </span>
              ) : (
                <span>
                  <strong>Bilancio Economico:</strong> La spesa stimata totale modificata è di <strong>€{currentTotalEstimatedCostWithDelta.toFixed(2)}</strong> su un budget massimo di €{maxBudget.toFixed(2)} (Rientra nel budget!).
                </span>
              )}
            </div>
          </div>

          {/* Interactive Customizer: Change & Customize Ingredients */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs uppercase tracking-wider font-extrabold text-zinc-500 flex items-center gap-1.5">
                <ShoppingBag className="w-3.5 h-3.5 text-blue-400" /> Ingredienti del Piatto
              </h4>
              <span className="text-[10px] font-bold text-zinc-400 bg-[#0a0a0c] px-2 py-0.5 rounded border border-zinc-850">
                Stima piatto: €{mealIngredientsCost.toFixed(2)}
              </span>
            </div>

            <div className="bg-[#0a0a0c] border border-zinc-850 rounded-xl overflow-hidden divide-y divide-zinc-900">
              {editedMeal.ingredients?.map((ing, idx) => {
                const isEditing = editingIngIndex === idx;
                return (
                  <div key={idx} className="p-3 flex items-center justify-between gap-3 text-xs">
                    {isEditing ? (
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-4 gap-2">
                        <input
                          type="text"
                          value={editIngName}
                          onChange={(e) => setEditIngName(e.target.value)}
                          className="px-2 py-1 bg-zinc-900 border border-zinc-800 rounded text-xs text-zinc-200"
                          placeholder="Ingrediente"
                        />
                        <input
                          type="text"
                          value={editIngQty}
                          onChange={(e) => setEditIngQty(e.target.value)}
                          className="px-2 py-1 bg-zinc-900 border border-zinc-800 rounded text-xs text-zinc-200"
                          placeholder="Quantità"
                        />
                        <select
                          value={editIngCat}
                          onChange={(e) => setEditIngCat(e.target.value)}
                          className="px-2 py-1 bg-zinc-900 border border-zinc-800 rounded text-xs text-zinc-400"
                        >
                          <option value="Ortofrutta">Ortofrutta</option>
                          <option value="Latticini">Latticini</option>
                          <option value="Dispensa">Dispensa</option>
                          <option value="Macelleria/Proteine">Macelleria/Proteine</option>
                          <option value="Pane/Panificati">Pane/Panificati</option>
                        </select>
                        <input
                          type="number"
                          step="0.05"
                          value={editIngPrice}
                          onChange={(e) => setEditIngPrice(e.target.value)}
                          className="px-2 py-1 bg-zinc-900 border border-zinc-800 rounded text-xs text-zinc-200"
                          placeholder="Prezzo (€)"
                        />
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 flex-1">
                        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full shrink-0"></span>
                        <span className="font-extrabold text-zinc-200">{ing.name}</span>
                        <span className="text-[10px] px-1.5 py-0.5 bg-zinc-900 text-zinc-400 rounded-full border border-zinc-850 font-medium">
                          {ing.quantity}
                        </span>
                        {ing.category && (
                          <span className="text-[9px] px-1.5 py-0.2 bg-zinc-950 text-blue-400 border border-zinc-900 rounded font-semibold ml-1">
                            {ing.category}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="flex items-center gap-1.5 shrink-0">
                      {isEditing ? (
                        <>
                          <button
                            onClick={saveEditingIngredient}
                            className="p-1 text-emerald-400 hover:bg-zinc-900 rounded cursor-pointer"
                            title="Salva ingrediente"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEditingIngIndex(null)}
                            className="p-1 text-zinc-500 hover:bg-zinc-900 rounded cursor-pointer"
                            title="Annulla"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="text-xs font-bold text-zinc-400 mr-2">
                            €{ing.estimatedPrice?.toFixed(2) || "0.00"}
                          </span>
                          <button
                            onClick={() => startEditingIngredient(idx)}
                            className="p-1 text-zinc-500 hover:text-blue-400 hover:bg-zinc-900 rounded transition-all cursor-pointer"
                            title="Modifica ingrediente"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleRemoveIngredient(idx)}
                            className="p-1 text-zinc-500 hover:text-rose-400 hover:bg-zinc-900 rounded transition-all cursor-pointer"
                            title="Elimina ingrediente"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Form to Add Ingredient Inline */}
            <form onSubmit={handleAddIngredient} className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-3.5 bg-[#0a0a0c] border border-zinc-850 rounded-xl items-center">
              <div className="sm:col-span-4">
                <input
                  type="text"
                  placeholder="Nuovo ingrediente..."
                  value={newIngName}
                  onChange={(e) => setNewIngName(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="sm:col-span-3">
                <input
                  type="text"
                  placeholder="Quantità, es: 200g"
                  value={newIngQty}
                  onChange={(e) => setNewIngQty(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="sm:col-span-3">
                <select
                  value={newIngCat}
                  onChange={(e) => setNewIngCat(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-400 focus:outline-none focus:border-blue-500"
                >
                  <option value="Ortofrutta">Ortofrutta</option>
                  <option value="Latticini">Latticini</option>
                  <option value="Dispensa">Dispensa</option>
                  <option value="Macelleria/Proteine">Macelleria/Proteine</option>
                  <option value="Pane/Panificati">Pane/Panificati</option>
                </select>
              </div>
              <div className="sm:col-span-2 flex gap-1 items-center">
                <input
                  type="number"
                  step="0.05"
                  placeholder="€1.00"
                  value={newIngPrice}
                  onChange={(e) => setNewIngPrice(e.target.value)}
                  className="w-full min-w-0 px-2 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-200 focus:outline-none focus:border-blue-500"
                />
                <button
                  type="submit"
                  className="p-1.5 bg-zinc-200 hover:bg-zinc-300 text-zinc-950 rounded-lg border border-blue-500 cursor-pointer shadow-sm"
                  title="Aggiungi ingrediente"
                >
                  <Plus className="w-4 h-4 text-blue-600 font-bold" />
                </button>
              </div>
            </form>
          </div>

          {/* Quick Variants Slider / Swapper */}
          {editedMeal.variants && editedMeal.variants.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs uppercase tracking-wider font-extrabold text-zinc-500 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-400" /> Varianti Disponibili
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {editedMeal.variants.map((v, i) => (
                  <button
                    key={i}
                    onClick={() => handleApplyVariant(v)}
                    className="p-2.5 rounded-xl border border-zinc-800 hover:border-blue-500/50 bg-[#0a0a0c] hover:bg-zinc-900 text-left text-[11px] font-medium text-zinc-300 leading-normal transition-all cursor-pointer flex flex-col justify-between"
                  >
                    <span>{v}</span>
                    <span className="text-[9px] text-blue-400 font-bold mt-2 flex items-center gap-1">
                      Applica Variante <Sparkles className="w-2.5 h-2.5 text-blue-400 animate-pulse" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* "Cambia piatto" Segment Controls */}
          <div className="space-y-3 border-t border-zinc-850 pt-5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs uppercase tracking-wider font-extrabold text-zinc-500">Cambia Piatto</h4>
              <div className="flex gap-2">
                <button
                  onClick={handleRandomReplace}
                  className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-blue-400 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5 animate-spin-slow" /> Sostituzione Casuale
                </button>
                <button
                  onClick={() => setShowManualSelection(!showManualSelection)}
                  className="px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 border border-blue-500 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shadow-sm"
                >
                  Scelta Manuale <ChevronDown className={`w-3.5 h-3.5 text-blue-600 transition-transform ${showManualSelection ? "rotate-180" : ""}`} />
                </button>
              </div>
            </div>

            {/* Manual Selection Collapsible Grid */}
            <AnimatePresence>
              {showManualSelection && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden space-y-2.5 bg-[#0a0a0c] p-4 rounded-xl border border-zinc-850"
                >
                  <p className="text-[10px] text-zinc-400 font-semibold uppercase">
                    Seleziona un'alternativa abbinata alla categoria <strong>{meal.type}</strong>:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                    {RECIPES_POOL.filter(r => r.type.toLowerCase() === meal.type.toLowerCase()).map((rec, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleManualSelect(rec)}
                        className="p-3 text-left bg-zinc-900 border border-zinc-800 hover:border-blue-500 rounded-xl transition-all cursor-pointer flex flex-col justify-between hover:bg-zinc-850"
                      >
                        <span className="font-extrabold text-xs text-zinc-200">{rec.recipeName}</span>
                        <span className="text-[10px] text-zinc-400 mt-1 line-clamp-2 leading-relaxed">{rec.description}</span>
                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-zinc-800/60 w-full text-[9px] font-bold text-zinc-500">
                          <span>{rec.prepTime}</span>
                          <span className="text-rose-400/90">{rec.calories} kcal</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>

        {/* Footer actions */}
        <div className="bg-[#0a0a0c] border-t border-zinc-800 p-4 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 rounded-xl transition-all border border-transparent cursor-pointer"
          >
            Chiudi
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 border border-blue-500 rounded-xl text-xs font-extrabold transition-all cursor-pointer shadow-md shadow-blue-500/10"
          >
            Salva & Esci
          </button>
        </div>

      </div>
    </div>
  );
}
