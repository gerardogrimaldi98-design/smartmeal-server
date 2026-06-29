import React from "react";
import { Euro, TrendingDown, PiggyBank, Sparkles } from "lucide-react";

interface BudgetMeterProps {
  maxBudget: number;
  estimatedCost: number;
  insight: string;
}

export default function BudgetMeter({ maxBudget, estimatedCost, insight }: BudgetMeterProps) {
  const percentage = Math.min(100, (estimatedCost / maxBudget) * 100);
  const savings = maxBudget - estimatedCost;
  const isOver = estimatedCost > maxBudget;

  return (
    <div className="bg-[#121214] p-5 rounded-2xl border border-zinc-800 shadow-lg space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-zinc-100 flex items-center gap-2">
          <Euro className="w-5 h-5 text-blue-400" />
          Budget & Analisi Costi
        </h3>
        <span className="text-xs bg-zinc-900 text-blue-400 font-bold px-2 py-1 rounded-md flex items-center gap-1 border border-zinc-800">
          <Sparkles className="w-3.5 h-3.5 text-blue-400 animate-pulse" /> Ottimizzato da AI
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 bg-[#0a0a0c] rounded-xl border border-zinc-800">
          <p className="text-[10px] uppercase tracking-wider font-bold text-zinc-500">Budget Max</p>
          <p className="text-lg font-extrabold text-zinc-100">€{maxBudget.toFixed(2)}</p>
        </div>
        <div className="p-3 bg-blue-950/20 rounded-xl border border-blue-900/30">
          <p className="text-[10px] uppercase tracking-wider font-bold text-blue-400">Spesa Stimata</p>
          <p className="text-lg font-extrabold text-blue-400">€{estimatedCost.toFixed(2)}</p>
        </div>
        <div className="p-3 bg-emerald-950/20 rounded-xl border border-emerald-900/30">
          <p className="text-[10px] uppercase tracking-wider font-bold text-emerald-400">Risparmio</p>
          <p className="text-lg font-extrabold text-emerald-400">
            {savings > 0 ? `+€${savings.toFixed(2)}` : "€0.00"}
          </p>
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-semibold text-zinc-400">
          <span>Utilizzo Budget</span>
          <span className={isOver ? "text-rose-400" : "text-blue-400"}>
            {percentage.toFixed(0)}%
          </span>
        </div>
        
        {/* Progress Bar Container */}
        <div className="w-full h-3 bg-[#0a0a0c] rounded-full overflow-hidden border border-zinc-850">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${
              isOver 
                ? "bg-rose-500" 
                : percentage > 90 
                ? "bg-amber-500" 
                : "bg-blue-500"
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      {insight && (
        <div className="p-3 bg-[#0a0a0c] border border-zinc-800 rounded-xl flex gap-2.5 items-start">
          <div className="p-1.5 bg-zinc-900 text-blue-400 rounded-lg mt-0.5 shrink-0 border border-zinc-800">
            <PiggyBank className="w-4 h-4" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-zinc-200">Consiglio Economico Smart</h4>
            <p className="text-xs text-zinc-400 leading-relaxed font-medium">{insight}</p>
          </div>
        </div>
      )}
    </div>
  );
}
