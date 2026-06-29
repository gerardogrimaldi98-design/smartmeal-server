import React, { useState } from "react";
import { 
  CalendarDays, 
  Clock, 
  Flame, 
  Utensils, 
  Info,
  ChevronRight,
  ChevronLeft,
  Sparkles
} from "lucide-react";
import { DayPlan, Meal } from "../types";
import MealDetailModal from "./MealDetailModal";

interface MealPlanViewProps {
  days: DayPlan[];
  allMealsInPlan: Meal[];
  maxBudget: number;
  totalEstimatedCost: number;
  onUpdateMeal: (mealId: string, updatedMeal: Meal) => void;
}

// Curated list of high-quality food photography from Unsplash to ensure quick, stable loading
function getFoodImage(recipeName: string, mealType: string): string {
  const name = recipeName.toLowerCase();
  const type = mealType.toLowerCase();

  if (name.includes("pasta") || name.includes("spaghetti") || name.includes("lasagna") || name.includes("pesto") || name.includes("maccheroni") || name.includes("carbonara")) {
    return "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=400&q=80"; // Pasta
  }
  if (name.includes("pollo") || name.includes("tacchino") || name.includes("pollo alla piastra")) {
    return "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=400&q=80"; // Chicken / Poultry
  }
  if (name.includes("carne") || name.includes("bistecca") || name.includes("hamburger") || name.includes("manzo") || name.includes("maiale")) {
    return "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=400&q=80"; // Red Meat
  }
  if (name.includes("pesce") || name.includes("salmone") || name.includes("tonno") || name.includes("merluzzo") || name.includes("orata") || name.includes("gamberi") || name.includes("sgombro")) {
    return "https://images.unsplash.com/photo-1485921325833-c519f76c4927?auto=format&fit=crop&w=400&q=80"; // Fish
  }
  if (name.includes("insalata") || name.includes("caprese") || name.includes("verdure") || name.includes("spinaci") || name.includes("zucchine") || name.includes("pomodor") || name.includes("carote")) {
    return "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=400&q=80"; // Salad / Vegetables
  }
  if (name.includes("zuppa") || name.includes("vellutata") || name.includes("minestra") || name.includes("legumi") || name.includes("lenticchie") || name.includes("ceci") || name.includes("fagioli")) {
    return "https://images.unsplash.com/photo-1547592165-e1d17fed6005?auto=format&fit=crop&w=400&q=80"; // Soup / Legumes
  }
  if (name.includes("uova") || name.includes("uovo") || name.includes("frittata") || name.includes("omelette") || name.includes("strapazzate")) {
    return "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=400&q=80"; // Eggs
  }
  if (name.includes("mela") || name.includes("banana") || name.includes("frutta") || name.includes("arance") || name.includes("pesca") || name.includes("fragole")) {
    return "https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=400&q=80"; // Fruits
  }
  if (name.includes("pane") || name.includes("panino") || name.includes("toast") || name.includes("piadina") || name.includes("sandwich") || name.includes("focaccia")) {
    return "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=400&q=80"; // Bread / Sandwich
  }
  if (name.includes("riso") || name.includes("risotto") || name.includes("orzo") || name.includes("farro") || name.includes("couscous") || name.includes("quinoa")) {
    return "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=400&q=80"; // Rice / Grain
  }
  if (name.includes("dolce") || name.includes("torta") || name.includes("biscott") || name.includes("cioccolato") || name.includes("muffin")) {
    return "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=400&q=80"; // Dessert
  }
  if (type.includes("colazione") || name.includes("pancake") || name.includes("yogurt") || name.includes("caffè") || name.includes("cereali") || name.includes("muesli")) {
    return "https://images.unsplash.com/photo-1493770348161-369560ae357d?auto=format&fit=crop&w=400&q=80"; // Breakfast general
  }
  
  // Default general beautiful food photo
  return "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=400&q=80";
}

const WEEKDAYS_IT = ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato", "Domenica"];

export default function MealPlanView({ 
  days,
  allMealsInPlan,
  maxBudget,
  totalEstimatedCost,
  onUpdateMeal
}: MealPlanViewProps) {
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [selectedMeal, setSelectedMeal] = useState<Meal | null>(null);

  if (days.length === 0) return null;

  const currentDay = days[selectedDayIndex];
  const currentDayLabel = WEEKDAYS_IT[(currentDay.dayNumber - 1) % 7] || `Giorno ${currentDay.dayNumber}`;

  // Map meal types to custom color themes
  const getMealTypeStyles = (type: string) => {
    const lowercaseType = type.toLowerCase();
    if (lowercaseType.includes("colazione")) {
      return {
        bg: "bg-sky-950/60 text-sky-400 border-sky-900/40",
        label: "Colazione"
      };
    }
    if (lowercaseType.includes("pranzo")) {
      return {
        bg: "bg-blue-950/60 text-sky-300 border-blue-900/40",
        label: "Pranzo"
      };
    }
    if (lowercaseType.includes("cena")) {
      return {
        bg: "bg-indigo-950/60 text-indigo-300 border-indigo-900/40",
        label: "Cena"
      };
    }
    if (lowercaseType.includes("merenda") || lowercaseType.includes("spuntino")) {
      return {
        bg: "bg-amber-950/60 text-amber-300 border-amber-900/40",
        label: "Merenda/Spuntino"
      };
    }
    return {
      bg: "bg-zinc-800 text-zinc-300 border-zinc-700",
      label: type
    };
  };

  return (
    <div className="bg-[#121214] p-5 rounded-2xl border border-zinc-800 shadow-lg space-y-5">
      {/* Header with Navigation */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-zinc-900 rounded-xl text-blue-400 border border-zinc-800">
            <CalendarDays className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-zinc-100 text-sm">Piano Alimentare</h3>
            <p className="text-xs text-zinc-400 font-medium">Menu personalizzato giorno per giorno • Clicca sui piatti per personalizzarli</p>
          </div>
        </div>

        {/* Day Selector Navigation Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            id="prev-day-btn"
            disabled={selectedDayIndex === 0}
            onClick={() => setSelectedDayIndex((prev) => Math.max(0, prev - 1))}
            className="p-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-950 border border-blue-500 disabled:opacity-35 disabled:hover:bg-zinc-100 transition-all cursor-pointer shadow-sm"
          >
            <ChevronLeft className="w-4 h-4 text-blue-600 font-bold" />
          </button>
          
          <div className="relative inline-flex items-center">
            <select
              value={selectedDayIndex}
              onChange={(e) => setSelectedDayIndex(Number(e.target.value))}
              className="appearance-none bg-zinc-900 border border-zinc-800 text-zinc-200 font-extrabold text-xs px-3 py-1.5 pr-8 rounded-xl cursor-pointer hover:border-zinc-700 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all text-center min-w-[130px] shadow-sm"
              style={{ textAlignLast: 'center' }}
            >
              {days.map((day, idx) => {
                const dayLabel = WEEKDAYS_IT[(day.dayNumber - 1) % 7] || `Giorno ${day.dayNumber}`;
                return (
                  <option key={day.dayNumber} value={idx} className="bg-[#121214] text-zinc-200 font-medium">
                    {dayLabel} ({day.dayNumber}/{days.length})
                  </option>
                );
              })}
            </select>
            <div className="pointer-events-none absolute right-2.5 flex items-center text-blue-500">
              <ChevronRight className="w-3.5 h-3.5 rotate-90" />
            </div>
          </div>

          <button
            type="button"
            id="next-day-btn"
            disabled={selectedDayIndex === days.length - 1}
            onClick={() => setSelectedDayIndex((prev) => Math.min(days.length - 1, prev + 1))}
            className="p-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-950 border border-blue-500 disabled:opacity-35 disabled:hover:bg-zinc-100 transition-all cursor-pointer shadow-sm"
          >
            <ChevronRight className="w-4 h-4 text-blue-600 font-bold" />
          </button>
        </div>
      </div>

      {/* Horizontal Scroll Days List with meal titles for interactive browsing */}
      <div className="flex gap-3 overflow-x-auto pb-3 pt-1 scrollbar-thin scrollbar-thumb-zinc-800">
        {days.map((day, idx) => {
          const isActive = idx === selectedDayIndex;
          const dayLabel = WEEKDAYS_IT[(day.dayNumber - 1) % 7] || `Giorno ${day.dayNumber}`;
          
          // Find Pranzo and Cena, or fallback to first two meals
          const lunchMeal = day.meals.find(m => m.type.toLowerCase().includes("pranzo"));
          const dinnerMeal = day.meals.find(m => m.type.toLowerCase().includes("cena"));
          const totalCalories = day.meals.reduce((sum, m) => sum + (m.calories || 0), 0);

          return (
            <button
              key={day.dayNumber}
              type="button"
              id={`day-tab-${day.dayNumber}`}
              onClick={() => setSelectedDayIndex(idx)}
              className={`flex flex-col text-left p-3.5 rounded-xl min-w-[200px] max-w-[240px] shrink-0 border transition-all cursor-pointer select-none ${
                isActive
                  ? "bg-blue-600 border-blue-400 ring-2 ring-blue-400/30 text-white shadow-md shadow-blue-500/20"
                  : "bg-[#0a0a0c] border-zinc-850 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-900/60"
              }`}
            >
              <div className="flex items-center justify-between w-full mb-1">
                <span className={`text-[10px] uppercase font-extrabold tracking-wider ${isActive ? "text-blue-100" : "text-blue-400"}`}>
                  {dayLabel}
                </span>
                {totalCalories > 0 && (
                  <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded border ${
                    isActive 
                      ? "text-blue-100 bg-blue-700/50 border-blue-500/30" 
                      : "text-zinc-400 bg-zinc-900 border-zinc-850"
                  }`}>
                    {totalCalories} kcal
                  </span>
                )}
              </div>
              <div className={`text-xs font-extrabold truncate w-full mt-1 ${isActive ? "text-white" : "text-zinc-200"}`}>
                {lunchMeal ? lunchMeal.recipeName : (day.meals[0]?.recipeName || "Nessun pasto")}
              </div>
              <div className={`text-[10px] truncate w-full mt-0.5 font-medium ${isActive ? "text-blue-200" : "text-zinc-500"}`}>
                {dinnerMeal ? `Cena: ${dinnerMeal.recipeName}` : (day.meals[1] ? `Cena: ${day.meals[1].recipeName}` : "Pasti pianificati")}
              </div>
            </button>
          );
        })}
      </div>

      {/* Meals Grid/List */}
      <div className="space-y-4">
        {currentDay.meals.map((meal, index) => {
          const styles = getMealTypeStyles(meal.type);
          const foodImg = getFoodImage(meal.recipeName, meal.type);
          return (
            <div
              key={meal.id || index}
              id={`meal-card-${index}`}
              onClick={() => setSelectedMeal(meal)}
              className="p-4 rounded-xl border border-zinc-800 hover:border-blue-500/80 hover:shadow-md hover:shadow-blue-500/5 bg-[#0a0a0c] hover:bg-zinc-900/30 active:scale-[0.99] transition-all flex flex-col sm:flex-row gap-4 items-stretch cursor-pointer group"
            >
              {/* Left food photo side */}
              <div className="w-full sm:w-28 h-28 sm:h-auto min-h-24 shrink-0 rounded-lg overflow-hidden relative border border-zinc-800 bg-zinc-900 group-hover:border-blue-500/40 transition-all">
                <img 
                  src={foodImg} 
                  alt={meal.recipeName}
                  className="w-full h-full object-cover grayscale-[15%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-300"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/50 via-transparent to-transparent"></div>
              </div>

              {/* Right content side */}
              <div className="flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className={`px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider rounded-lg border ${styles.bg}`}>
                      {styles.label}
                    </span>

                    <div className="flex items-center gap-3 text-[10px] text-zinc-400 font-bold">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-zinc-500" />
                        <span>{meal.prepTime}</span>
                      </div>
                      {meal.calories > 0 && (
                        <div className="flex items-center gap-1">
                          <Flame className="w-3.5 h-3.5 text-rose-500" />
                          <span>{meal.calories} kcal</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <h4 className="font-extrabold text-zinc-100 text-sm flex items-center gap-1.5 group-hover:text-blue-400 transition-colors">
                    <Utensils className="w-4 h-4 text-blue-400 shrink-0" />
                    {meal.recipeName}
                  </h4>
                  <p className="text-xs text-zinc-400 leading-relaxed font-medium">
                    {meal.description}
                  </p>
                  
                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-blue-400 mt-2 bg-blue-950/20 px-2 py-0.5 rounded border border-blue-900/30 group-hover:bg-blue-950/40 transition-all">
                    Personalizza & Ricetta <ChevronRight className="w-3 h-3 text-blue-500 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-3 bg-blue-950/20 rounded-xl border border-blue-900/30 flex gap-2.5 items-start">
        <div className="p-1.5 bg-zinc-900 text-blue-400 rounded-lg shrink-0 border border-zinc-800">
          <Info className="w-4 h-4" />
        </div>
        <p className="text-xs text-blue-300 leading-relaxed font-medium">
          <strong>Tip:</strong> Clicca su un pasto qualsiasi per visualizzare le istruzioni dettagliate di preparazione, personalizzare gli ingredienti, o sostituirlo all'istante!
        </p>
      </div>

      {/* Meal details, recipe, customizer & alternative dishes modal */}
      {selectedMeal && (
        <MealDetailModal
          meal={selectedMeal}
          dayNumber={currentDay.dayNumber}
          allMealsInDay={currentDay.meals}
          allMealsInPlan={allMealsInPlan}
          maxBudget={maxBudget}
          totalEstimatedCost={totalEstimatedCost}
          onClose={() => setSelectedMeal(null)}
          onUpdate={(updatedMeal) => {
            onUpdateMeal(selectedMeal.id, updatedMeal);
            setSelectedMeal(updatedMeal); // keep local modal state updated
          }}
        />
      )}
    </div>
  );
}
