import React, { useState } from "react";
import { 
  Calendar, 
  Euro, 
  Utensils, 
  Heart, 
  ShieldAlert, 
  Sparkles, 
  ChefHat, 
  Plus, 
  X,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface OnboardingFormProps {
  onSubmit: (data: {
    duration: number;
    budget: number;
    mealFrequency: number;
    preferences: string;
    restrictions: string;
  }) => void;
  isLoading: boolean;
}

const DIET_RESTRICTIONS_PRESETS = [
  "Senza glutine",
  "Intolleranza al lattosio",
  "Vegano",
  "Vegetariano",
  "Senza nichel",
  "No pesce/crostacei",
  "No frutta a guscio",
  "Low carb"
];

const PRESET_BUDGETS = [30, 50, 75, 100, 150];

export default function OnboardingForm({ onSubmit, isLoading }: OnboardingFormProps) {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const totalSteps = 5;

  // Form states
  const [duration, setDuration] = useState<number>(5);
  const [budget, setBudget] = useState<number>(75);
  const [mealFrequency, setMealFrequency] = useState<number>(3);
  
  // Tag fields
  const [prefInput, setPrefInput] = useState("");
  const [preferences, setPreferences] = useState<string[]>([]);
  
  const [selectedRestrictions, setSelectedRestrictions] = useState<string[]>([]);
  const [customRestriction, setCustomRestriction] = useState("");

  // Validation messages per step
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleAddPreference = (e: React.FormEvent) => {
    e.preventDefault();
    if (prefInput.trim()) {
      if (!preferences.includes(prefInput.trim())) {
        setPreferences([...preferences, prefInput.trim()]);
      }
      setPrefInput("");
      setValidationError(null);
    }
  };

  const handleRemovePreference = (index: number) => {
    setPreferences(preferences.filter((_, i) => i !== index));
  };

  const handleToggleRestriction = (tag: string) => {
    if (selectedRestrictions.includes(tag)) {
      setSelectedRestrictions(selectedRestrictions.filter((t) => t !== tag));
    } else {
      setSelectedRestrictions([...selectedRestrictions, tag]);
    }
  };

  const handleAddCustomRestriction = (e: React.FormEvent) => {
    e.preventDefault();
    if (customRestriction.trim()) {
      if (!selectedRestrictions.includes(customRestriction.trim())) {
        setSelectedRestrictions([...selectedRestrictions, customRestriction.trim()]);
      }
      setCustomRestriction("");
    }
  };

  const validateStep = (step: number): boolean => {
    setValidationError(null);
    if (step === 1) {
      if (duration < 1 || duration > 14 || isNaN(duration)) {
        setValidationError("Inserisci una durata valida compresa tra 1 e 14 giorni.");
        return false;
      }
    }
    if (step === 2) {
      if (budget < 10 || budget > 500 || isNaN(budget)) {
        setValidationError("Inserisci un budget valido compreso tra €10 e €500.");
        return false;
      }
    }
    if (step === 3) {
      if (![2, 3, 4].includes(mealFrequency)) {
        setValidationError("Seleziona una frequenza pasti valida.");
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(totalSteps, prev + 1));
    }
  };

  const handlePrev = () => {
    setValidationError(null);
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateStep(currentStep)) {
      onSubmit({
        duration,
        budget,
        mealFrequency,
        preferences: preferences.join(", "),
        restrictions: selectedRestrictions.join(", "),
      });
    }
  };

  const progressPercentage = (currentStep / totalSteps) * 100;

  // Render descriptive steps
  const renderStepTitleAndDesc = () => {
    switch (currentStep) {
      case 1:
        return {
          icon: <Calendar className="w-8 h-8 text-blue-400" />,
          title: "Durata del piano",
          desc: "Seleziona per quanti giorni desideri pianificare il tuo menu personalizzato."
        };
      case 2:
        return {
          icon: <Euro className="w-8 h-8 text-blue-400" />,
          title: "Budget Massimo",
          desc: "Indica il budget totale stimato per l'intera spesa dei pasti generati."
        };
      case 3:
        return {
          icon: <Utensils className="w-8 h-8 text-blue-400" />,
          title: "Frequenza Pasti",
          desc: "Configura il numero di pasti giornalieri che desideri inserire nel piano."
        };
      case 4:
        return {
          icon: <Heart className="w-8 h-8 text-rose-400 animate-pulse" />,
          title: "I tuoi piatti preferiti",
          desc: "Aggiungi ingredienti irrinunciabili o piatti preferiti che l'AI cercherà di inserire."
        };
      case 5:
        return {
          icon: <ShieldAlert className="w-8 h-8 text-amber-400" />,
          title: "Restrizioni alimentari",
          desc: "Specifica allergie, intolleranze o regimi particolari da escludere rigorosamente."
        };
      default:
        return {
          icon: <ChefHat className="w-8 h-8 text-blue-400" />,
          title: "Pianifica SmartMeal",
          desc: "Imposta i tuoi parametri."
        };
    }
  };

  const stepDetails = renderStepTitleAndDesc();

  return (
    <form onSubmit={handleSubmit} id="onboarding-form" className="bg-[#121214] rounded-2xl border border-zinc-800 shadow-xl max-w-xl mx-auto overflow-hidden animate-fade-in">
      {/* Step Progress Header */}
      <div className="bg-[#0a0a0c] px-6 py-4 border-b border-zinc-800">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-zinc-900 rounded-lg text-blue-400 border border-zinc-800">
              <ChefHat className="w-4 h-4" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">SmartMeal Wizard</span>
          </div>
          <span className="text-xs font-extrabold text-blue-400 bg-blue-950/40 px-2 py-1 rounded border border-blue-900/30">
            Step {currentStep} di {totalSteps}
          </span>
        </div>
        {/* Progress Bar */}
        <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
          <div 
            className="h-full bg-blue-500 rounded-full transition-all duration-300"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      {/* Main Step Content Frame */}
      <div className="p-6 space-y-6">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-zinc-900 rounded-xl border border-zinc-800 shrink-0">
            {stepDetails.icon}
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-zinc-100">{stepDetails.title}</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">{stepDetails.desc}</p>
          </div>
        </div>

        <hr className="border-zinc-800/80" />

        {validationError && (
          <div className="p-3 bg-rose-950/30 border border-rose-900/40 rounded-xl text-rose-400 text-xs font-medium animate-pulse">
            {validationError}
          </div>
        )}

        {/* Animated Slide Content */}
        <div className="min-h-[160px] flex flex-col justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              transition={{ duration: 0.15 }}
              className="space-y-4"
            >
              {/* STEP 1: DURATA */}
              {currentStep === 1 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-4 gap-2">
                    {[3, 5, 7, 10].map((days) => (
                      <button
                        key={days}
                        type="button"
                        id={`duration-btn-${days}`}
                        onClick={() => {
                          setDuration(days);
                          setValidationError(null);
                        }}
                        className={`py-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                          duration === days
                            ? "bg-zinc-200 border-2 border-blue-500 text-zinc-950 shadow-md shadow-blue-500/10"
                            : "bg-[#0a0a0c] border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-900"
                        }`}
                      >
                        {days} giorni
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-2 bg-[#0a0a0c] p-3 rounded-xl border border-zinc-800">
                    <span className="text-xs text-zinc-400">O inserisci durata personalizzata (1-14):</span>
                    <input
                      type="number"
                      min={1}
                      max={14}
                      value={duration}
                      id="custom-duration-input"
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        setDuration(isNaN(val) ? 1 : val);
                        setValidationError(null);
                      }}
                      className="w-16 px-2 py-1 text-center bg-zinc-900 border border-zinc-800 rounded-lg text-xs font-bold text-zinc-200 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              )}

              {/* STEP 2: BUDGET */}
              {currentStep === 2 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {PRESET_BUDGETS.map((amount) => (
                      <button
                        key={amount}
                        type="button"
                        id={`budget-preset-btn-${amount}`}
                        onClick={() => {
                          setBudget(amount);
                          setValidationError(null);
                        }}
                        className={`px-4 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                          budget === amount
                            ? "bg-zinc-200 border-2 border-blue-500 text-zinc-950 shadow-md shadow-blue-500/10"
                            : "bg-[#0a0a0c] border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-900"
                        }`}
                      >
                        €{amount}
                      </button>
                    ))}
                  </div>
                  <div className="space-y-2 pt-2 bg-[#0a0a0c] p-3 rounded-xl border border-zinc-800">
                    <div className="flex justify-between text-[11px] text-zinc-400 font-bold">
                      <span>Min: €10</span>
                      <span className="text-blue-400">Impostato: €{budget}</span>
                      <span>Max: €300</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={300}
                      step={5}
                      value={budget}
                      id="budget-range-slider"
                      onChange={(e) => {
                        setBudget(parseInt(e.target.value, 10));
                        setValidationError(null);
                      }}
                      className="w-full accent-blue-500 h-1.5 bg-zinc-900 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                </div>
              )}

              {/* STEP 3: FREQUENZA PASTI */}
              {currentStep === 3 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  {[2, 3, 4].map((freq) => {
                    const label = freq === 2 ? "2 pasti" : freq === 3 ? "3 pasti" : "4 pasti";
                    const subtitle = freq === 2 ? "Pranzo e Cena" : freq === 3 ? "Colazione, Pranzo, Cena" : "Colazione, Pranzo, Cena + Merenda";
                    const isSelected = mealFrequency === freq;
                    return (
                      <button
                        key={freq}
                        type="button"
                        id={`freq-opt-${freq}`}
                        onClick={() => {
                          setMealFrequency(freq);
                          setValidationError(null);
                        }}
                        className={`flex flex-col text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                          isSelected
                            ? "bg-zinc-900 border-blue-500 ring-2 ring-blue-500/20"
                            : "bg-[#0a0a0c] border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900"
                        }`}
                      >
                        <span className="font-bold text-zinc-100 text-xs">{label}</span>
                        <span className="text-[10px] text-zinc-400 mt-1 mb-2.5 leading-tight">{subtitle}</span>
                        <div className="flex flex-wrap gap-1 mt-auto">
                          {freq >= 3 && <span className="px-1.5 py-0.5 bg-blue-950 text-blue-400 rounded text-[9px] font-bold border border-blue-900/40">Colazione</span>}
                          <span className="px-1.5 py-0.5 bg-zinc-800 rounded text-[9px] font-semibold text-zinc-400 border border-zinc-700">Pranzo</span>
                          <span className="px-1.5 py-0.5 bg-zinc-800 rounded text-[9px] font-semibold text-zinc-400 border border-zinc-700">Cena</span>
                          {freq === 4 && <span className="px-1.5 py-0.5 bg-amber-950/60 text-amber-300 rounded text-[9px] font-medium border border-amber-900/60">Merenda</span>}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* STEP 4: PREFERENZE */}
              {currentStep === 4 && (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="es: pasta al pesto, pollo, mele..."
                      value={prefInput}
                      id="preference-text-input"
                      onChange={(e) => setPrefInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddPreference(e);
                        }
                      }}
                      className="flex-1 px-3 py-2 bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-xl text-xs focus:outline-none focus:border-blue-500 placeholder-zinc-500"
                    />
                    <button
                      type="button"
                      id="add-preference-btn"
                      onClick={handleAddPreference}
                      className="px-3.5 py-2 bg-zinc-200 text-zinc-950 rounded-xl hover:bg-zinc-300 transition-all text-xs font-bold flex items-center gap-1 border border-blue-500 cursor-pointer shadow-sm"
                    >
                      <Plus className="w-3.5 h-3.5 text-blue-600" /> Aggiungi
                    </button>
                  </div>
                  
                  {preferences.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 p-3 bg-[#0a0a0c] rounded-xl border border-zinc-800 max-h-24 overflow-y-auto">
                      {preferences.map((pref, i) => (
                        <span
                          key={i}
                          id={`preference-chip-${i}`}
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-zinc-900 border border-zinc-800 rounded-full text-[10px] font-bold text-zinc-200 shadow-sm"
                        >
                          {pref}
                          <button
                            type="button"
                            onClick={() => handleRemovePreference(i)}
                            className="text-zinc-500 hover:text-rose-400 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-zinc-500 text-[11px] bg-[#0a0a0c] rounded-xl border border-zinc-800/50 border-dashed">
                      Nessun piatto preferito inserito (opzionale)
                    </div>
                  )}
                </div>
              )}

              {/* STEP 5: RESTRIZIONI */}
              {currentStep === 5 && (
                <div className="space-y-3.5">
                  <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-1">
                    {DIET_RESTRICTIONS_PRESETS.map((tag) => {
                      const active = selectedRestrictions.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          id={`preset-restriction-${tag.replace(/\s+/g, "-").toLowerCase()}`}
                          onClick={() => handleToggleRestriction(tag)}
                          className={`px-2.5 py-1.5 rounded-xl border text-[10px] font-bold transition-all cursor-pointer ${
                            active
                              ? "bg-amber-950/60 border-amber-500 text-amber-300 ring-1 ring-amber-500/20"
                              : "bg-[#0a0a0c] border-zinc-800 text-zinc-400 hover:border-zinc-700"
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Altre allergie o alimenti da evitare..."
                      value={customRestriction}
                      id="custom-restriction-input"
                      onChange={(e) => setCustomRestriction(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddCustomRestriction(e);
                        }
                      }}
                      className="flex-1 px-3 py-2 bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-xl text-xs focus:outline-none focus:border-blue-500 placeholder-zinc-500"
                    />
                    <button
                      type="button"
                      id="add-custom-restriction-btn"
                      onClick={handleAddCustomRestriction}
                      className="px-3.5 py-2 bg-zinc-200 text-zinc-950 rounded-xl hover:bg-zinc-300 transition-all text-xs font-bold flex items-center gap-1 border border-blue-500 cursor-pointer shadow-sm"
                    >
                      <Plus className="w-3.5 h-3.5 text-blue-600" /> Aggiungi
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Steps Navigation Controls */}
      <div className="bg-[#0a0a0c] px-6 py-4 border-t border-zinc-800 flex items-center justify-between">
        <button
          type="button"
          onClick={handlePrev}
          disabled={currentStep === 1 || isLoading}
          className="px-4 py-2 bg-zinc-900 text-zinc-300 hover:text-zinc-100 border border-zinc-800 hover:bg-zinc-800 rounded-xl text-xs font-bold transition-all flex items-center gap-1 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" /> Indietro
        </button>

        {currentStep < totalSteps ? (
          <button
            type="button"
            onClick={handleNext}
            className="px-4 py-2 bg-zinc-200 text-zinc-950 hover:bg-zinc-300 border border-blue-500 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shadow-sm"
          >
            Avanti <ChevronRight className="w-4 h-4 text-blue-600" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={isLoading}
            id="submit-plan-btn"
            className="px-5 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 rounded-xl text-xs font-bold transition-all disabled:opacity-50 border border-blue-500 flex items-center gap-1.5 cursor-pointer shadow-md shadow-blue-500/10 animate-pulse"
          >
            {isLoading ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-zinc-950/30 border-t-zinc-950 rounded-full animate-spin"></div>
                Creazione...
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-blue-600" /> Genera Piano
              </>
            )}
          </button>
        )}
      </div>
    </form>
  );
}
