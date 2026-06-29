import React, { useState, useEffect } from "react";
import OnboardingForm from "./components/OnboardingForm";
import MealPlanView from "./components/MealPlanView";
import ShoppingList from "./components/ShoppingList";
import BudgetMeter from "./components/BudgetMeter";
import { MealPlan, ShoppingCategory, ShoppingItem, Meal } from "./types";
import { 
  Sparkles, 
  Utensils, 
  ShoppingBag, 
  RotateCcw, 
  Plus, 
  Trash2, 
  CheckCircle,
  Clock,
  Euro,
  Scale
} from "lucide-react";
import { aggregateShoppingList } from "./utils";
import { RECIPES_POOL } from "./recipesPool";

export default function App() {
  const [mealPlan, setMealPlan] = useState<MealPlan | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmNewPlan, setConfirmNewPlan] = useState<boolean>(false);

  // Load plan from localStorage if exists
  useEffect(() => {
    const savedPlan = localStorage.getItem("smartmeal_active_plan");
    if (savedPlan) {
      try {
        setMealPlan(JSON.parse(savedPlan));
      } catch (e) {
        console.error("Failed to parse saved plan:", e);
      }
    }
  }, []);

  const handleGeneratePlan = async (formData: {
    duration: number;
    budget: number;
    mealFrequency: number;
    preferences: string;
    restrictions: string;
  }) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/generate-plan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Impossibile generare il piano alimentare. Riprova più tardi.");
      }

      const data = await response.json();
      
      // Assign IDs to meals and guarantee ingredients, instructions, and variants are populated
      let mealIdCounter = 1;
      const daysWithIds = data.days.map((day: any) => ({
        ...day,
        meals: day.meals.map((meal: any) => {
          // Find fallback recipe in pool if ingredients or instructions are missing
          const matchingPoolRecipe = RECIPES_POOL.find(
            (r) => r.recipeName.toLowerCase() === meal.recipeName.toLowerCase()
          );

          return {
            ...meal,
            id: `meal-${mealIdCounter++}`,
            ingredients: meal.ingredients || matchingPoolRecipe?.ingredients || [
              { name: meal.recipeName, quantity: "1 porzione", category: "Dispensa", estimatedPrice: 2.50 }
            ],
            instructions: meal.instructions || matchingPoolRecipe?.instructions || "Cuoci gli ingredienti a fuoco medio, condisci a piacere e servi ben caldo.",
            variants: meal.variants || matchingPoolRecipe?.variants || [
              "Sostituisci la proteina principale con tofu o ceci per un'opzione vegana",
              "Utilizza pasta, riso o pane integrale per aumentare le fibre",
              "Aggiungi un mix di verdure fresche di stagione a piacere"
            ],
          };
        }),
      }));

      // Aggregate initial shopping list and total cost from meals
      const initialShoppingList = aggregateShoppingList(daysWithIds, new Set<string>());
      const initialTotalCost = initialShoppingList.reduce(
        (sum, cat) => sum + cat.items.reduce((catSum, item) => catSum + item.estimatedPrice, 0),
        0
      );

      const fullPlan: MealPlan = {
        id: `plan-${Date.now()}`,
        createdAt: new Date().toISOString(),
        duration: formData.duration,
        budget: formData.budget,
        mealFrequency: formData.mealFrequency,
        preferences: formData.preferences,
        restrictions: formData.restrictions,
        days: daysWithIds,
        shoppingList: initialShoppingList,
        totalEstimatedCost: Math.round(initialTotalCost * 100) / 100,
        budgetInsight: data.budgetInsight
      };

      setMealPlan(fullPlan);
      localStorage.setItem("smartmeal_active_plan", JSON.stringify(fullPlan));
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Qualcosa è andato storto nella connessione con il server.");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleShoppingItem = (categoryName: string, itemId: string) => {
    if (!mealPlan) return;

    const updatedShoppingList = mealPlan.shoppingList.map((cat) => {
      if (cat.category === categoryName) {
        return {
          ...cat,
          items: cat.items.map((item) => {
            if (item.id === itemId) {
              return { ...item, checked: !item.checked };
            }
            return item;
          }),
        };
      }
      return cat;
    });

    const updatedPlan = {
      ...mealPlan,
      shoppingList: updatedShoppingList,
    };

    setMealPlan(updatedPlan);
    localStorage.setItem("smartmeal_active_plan", JSON.stringify(updatedPlan));
  };

  const handleUpdateMeal = (mealId: string, updatedMeal: Meal) => {
    if (!mealPlan) return;

    // 1. Update the meal in the days array
    const updatedDays = mealPlan.days.map((day) => ({
      ...day,
      meals: day.meals.map((meal) => (meal.id === mealId ? updatedMeal : meal)),
    }));

    // 2. Re-aggregate the shopping list while keeping the checked state
    const checkedItemNames = new Set<string>();
    mealPlan.shoppingList.forEach((cat) => {
      cat.items.forEach((item) => {
        if (item.checked) {
          checkedItemNames.add(item.name.toLowerCase());
        }
      });
    });

    const updatedShoppingList = aggregateShoppingList(updatedDays, checkedItemNames);

    // 3. Recalculate total estimated cost
    const newTotalCost = updatedShoppingList.reduce(
      (sum, cat) => sum + cat.items.reduce((catSum, item) => catSum + item.estimatedPrice, 0),
      0
    );

    const updatedPlan: MealPlan = {
      ...mealPlan,
      days: updatedDays,
      shoppingList: updatedShoppingList,
      totalEstimatedCost: Math.round(newTotalCost * 100) / 100,
    };

    setMealPlan(updatedPlan);
    localStorage.setItem("smartmeal_active_plan", JSON.stringify(updatedPlan));
  };

  const handleResetShoppingList = () => {
    if (!mealPlan) return;

    const resetShoppingList = mealPlan.shoppingList.map((cat) => ({
      ...cat,
      items: cat.items.map((item) => ({ ...item, checked: false })),
    }));

    const updatedPlan = {
      ...mealPlan,
      shoppingList: resetShoppingList,
    };

    setMealPlan(updatedPlan);
    localStorage.setItem("smartmeal_active_plan", JSON.stringify(updatedPlan));
  };

  const handleStartNewPlan = () => {
    setMealPlan(null);
    localStorage.removeItem("smartmeal_active_plan");
    setConfirmNewPlan(false);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-zinc-100 flex flex-col font-sans">
      {/* Top Elegant Header Banner */}
      <header className="bg-[#121214] border-b border-zinc-800 sticky top-0 z-50 shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-600 text-white rounded-xl shadow-md shadow-blue-500/20">
              <Sparkles className="w-5 h-5 animate-pulse text-blue-200" />
            </div>
            <div>
              <h1 className="font-extrabold text-base tracking-tight text-white">SmartMeal Planner</h1>
              <p className="text-[10px] text-blue-400 font-bold uppercase tracking-wider">AI Alimentazione & Spesa</p>
            </div>
          </div>

          {mealPlan && (
            <div className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-850 p-1 rounded-xl">
              {confirmNewPlan ? (
                <>
                  <span className="text-[10px] font-extrabold text-amber-400 px-1.5 uppercase tracking-wide">Sicuro?</span>
                  <button
                    onClick={() => setConfirmNewPlan(false)}
                    className="px-2 py-1 text-[10px] font-bold text-zinc-400 hover:text-zinc-200 rounded-lg cursor-pointer transition-all"
                  >
                    Annulla
                  </button>
                  <button
                    onClick={handleStartNewPlan}
                    id="new-plan-confirm-btn"
                    className="px-2.5 py-1 text-[10px] font-bold bg-rose-600 hover:bg-rose-500 text-white rounded-lg cursor-pointer transition-all"
                  >
                    Sì, cancella
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setConfirmNewPlan(true)}
                  id="new-plan-btn"
                  className="px-3 py-1.5 bg-rose-950/20 hover:bg-rose-900/30 text-rose-400 border border-rose-900/40 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                  Cancella Piano
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
        {error && (
          <div id="error-banner" className="mb-6 p-4 bg-rose-950/30 border border-rose-800 text-rose-300 rounded-2xl text-xs font-semibold flex items-start justify-between gap-2.5 shadow-sm">
            <div className="flex items-start gap-2.5">
              <span className="text-base">⚠️</span>
              <div className="space-y-1">
                <p className="font-bold">Attenzione, si è verificato un errore</p>
                <p>{error}</p>
              </div>
            </div>
            <button 
              onClick={() => setError(null)}
              className="px-2.5 py-1 text-[10px] font-bold bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg cursor-pointer transition-all shrink-0"
            >
              Chiudi
            </button>
          </div>
        )}

        {!mealPlan && !loading ? (
          /* Landing & Onboarding State */
          <div className="space-y-8 animate-fade-in">
            <div className="text-center max-w-xl mx-auto space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-zinc-900 text-blue-400 text-xs font-extrabold rounded-full border border-zinc-800">
                <Sparkles className="w-3 h-3 text-blue-400" /> PIANI ALIMENTARI BASATI SU BUDGET REALE
              </span>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-none">
                La spesa intelligente guidata dall'IA
              </h2>
              <p className="text-sm text-zinc-400 font-medium max-w-md mx-auto">
                Genera in pochi secondi un menù giornaliero vario ed economico. Ottieni la lista della spesa precisa ordinata per corsie del supermercato, stando rigorosamente nel tuo budget di spesa.
              </p>
            </div>

            <OnboardingForm onSubmit={handleGeneratePlan} isLoading={loading} />

            {/* Compact inline summary badges for a much cleaner landing screen */}
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2.5 max-w-xl mx-auto pt-2 text-center text-[10px] text-zinc-400 font-extrabold uppercase tracking-wider">
              <span className="flex items-center gap-1.5"><Euro className="w-3.5 h-3.5 text-blue-500" /> Prezzi Reali</span>
              <span className="flex items-center gap-1.5"><Scale className="w-3.5 h-3.5 text-blue-500" /> Zero Sprechi</span>
              <span className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-blue-500" /> Menu Su Misura</span>
            </div>
          </div>
        ) : loading ? (
          /* Beautiful loading skeleton with suggestions and progress animation */
          <div id="loading-skeleton" className="max-w-lg mx-auto py-12 text-center space-y-6">
            <div className="relative w-20 h-20 mx-auto">
              {/* Outer rotating ring */}
              <div className="absolute inset-0 border-4 border-zinc-800 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-transparent border-t-blue-500 rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center text-blue-400">
                <Utensils className="w-8 h-8 animate-bounce" />
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-bold text-white">Cucinando il tuo piano ideale...</h3>
              <p className="text-xs text-zinc-400 font-medium max-w-sm mx-auto">
                L'IA sta componendo le migliori ricette, calcolando i pesi e calibrando i costi nel database dei prezzi medi degli alimenti.
              </p>
            </div>

            {/* Simulated tip bar */}
            <div className="p-4 bg-[#121214] border border-zinc-800 rounded-2xl text-left text-xs text-zinc-300 max-w-md mx-auto space-y-1">
              <span className="font-bold uppercase tracking-wider text-[10px] text-blue-400">Consiglio del giorno:</span>
              <p className="font-medium text-zinc-300">
                Se imposti un budget molto basso, l'intelligenza artificiale darà priorità a proteine economiche (uova, legumi) e a ingredienti versatili a lungo termine.
              </p>
            </div>
          </div>
        ) : (
          /* Split view of the active Meal Plan + Shopping List & Budget Analytics */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in">
            {/* Left side: Meal Plan Day-by-Day (Takes 7/12 grid) */}
            <div className="lg:col-span-7 space-y-6">
              {mealPlan && (
                <MealPlanView 
                  days={mealPlan.days} 
                  allMealsInPlan={mealPlan.days.flatMap(d => d.meals)}
                  maxBudget={mealPlan.budget}
                  totalEstimatedCost={mealPlan.totalEstimatedCost}
                  onUpdateMeal={handleUpdateMeal}
                />
              )}
            </div>

            {/* Right side: Shopping List & Budget Insights (Takes 5/12 grid) */}
            <div className="lg:col-span-5 space-y-6">
              {mealPlan && (
                <>
                  <BudgetMeter 
                    maxBudget={mealPlan.budget} 
                    estimatedCost={mealPlan.totalEstimatedCost} 
                    insight={mealPlan.budgetInsight} 
                  />
                  <ShoppingList 
                    categories={mealPlan.shoppingList} 
                    onToggleItem={handleToggleShoppingItem}
                    onResetShoppingList={handleResetShoppingList}
                  />
                </>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Modern Compact Footer */}
      <footer className="bg-[#121214] border-t border-zinc-800 py-6 mt-auto text-center text-xs text-zinc-500 font-medium">
        <p>© 2026 SmartMeal Planner AI. Creato con passione per un'alimentazione sostenibile ed economica.</p>
      </footer>
    </div>
  );
}
