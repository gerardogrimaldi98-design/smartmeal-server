import React, { useState } from "react";
import { 
  ShoppingBag, 
  Check, 
  Square, 
  CheckSquare, 
  Copy, 
  Share2, 
  Search, 
  Sparkles,
  ClipboardCheck,
  RotateCcw
} from "lucide-react";
import { ShoppingCategory, ShoppingItem } from "../types";

interface ShoppingListProps {
  categories: ShoppingCategory[];
  onToggleItem: (categoryId: string, itemId: string) => void;
  onResetShoppingList: () => void;
}

export default function ShoppingList({ categories, onToggleItem, onResetShoppingList }: ShoppingListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [copied, setCopied] = useState(false);

  // Calculate stats
  let totalItemsCount = 0;
  let checkedItemsCount = 0;
  categories.forEach((cat) => {
    cat.items.forEach((item) => {
      totalItemsCount++;
      if (item.checked) {
        checkedItemsCount++;
      }
    });
  });

  const completionPercent = totalItemsCount > 0 ? (checkedItemsCount / totalItemsCount) * 100 : 0;

  // Filter list
  const filteredCategories = categories.map((cat) => {
    const filteredItems = cat.items.filter((item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    return {
      ...cat,
      items: filteredItems,
    };
  }).filter((cat) => cat.items.length > 0);

  // Copy shopping list to clipboard
  const handleCopyList = () => {
    let text = "🛒 *SmartMeal Planner - Lista della Spesa* 🛒\n\n";
    categories.forEach((cat) => {
      text += `📂 *${cat.category.toUpperCase()}*\n`;
      cat.items.forEach((item) => {
        const checkMark = item.checked ? "✅" : "⬜";
        text += `${checkMark} ${item.name} (${item.quantity}) - ~€${item.estimatedPrice.toFixed(2)}\n`;
      });
      text += "\n";
    });
    
    const totalCost = categories.reduce((total, cat) => 
      total + cat.items.reduce((sum, item) => sum + item.estimatedPrice, 0)
    , 0);
    
    text += `💰 *Costo stimato totale:* €${totalCost.toFixed(2)}\n\nGenerato con SmartMeal Planner AI!`;

    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(err => {
      console.error("Impossibile copiare il testo: ", err);
    });
  };

  return (
    <div className="bg-[#121214] p-5 rounded-2xl border border-zinc-800 shadow-lg space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-zinc-900 rounded-xl text-blue-400 border border-zinc-800">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-zinc-100 text-sm">Lista della Spesa</h3>
            <p className="text-xs text-zinc-400 font-medium">Spunta gli ingredienti mentre compri</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            id="reset-shopping-list-btn"
            onClick={onResetShoppingList}
            title="Azzera spunte"
            className="p-2 text-zinc-950 bg-zinc-100 hover:bg-zinc-200 rounded-xl border border-blue-500 transition-all cursor-pointer shadow-sm"
          >
            <RotateCcw className="w-4 h-4 text-blue-600 font-bold" />
          </button>
          
          <button
            type="button"
            id="copy-shopping-list-btn"
            onClick={handleCopyList}
            className="px-3 py-2 bg-zinc-100 text-zinc-950 hover:bg-zinc-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border border-blue-500 shadow-sm"
          >
            {copied ? (
              <>
                <ClipboardCheck className="w-4 h-4 text-blue-600 animate-bounce" /> Copiato!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-blue-600" /> Copia Lista
              </>
            )}
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5 bg-[#0a0a0c] p-3 rounded-xl border border-zinc-800">
        <div className="flex justify-between text-xs font-bold text-zinc-300">
          <span>Acquisti completati</span>
          <span className="text-blue-400">
            {checkedItemsCount} di {totalItemsCount} ({completionPercent.toFixed(0)}%)
          </span>
        </div>
        <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-500 rounded-full transition-all duration-300"
            style={{ width: `${completionPercent}%` }}
          />
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Cerca ingrediente..."
          value={searchTerm}
          id="shopping-list-search-input"
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-[#0a0a0c] border border-zinc-800 text-zinc-100 rounded-xl text-xs focus:outline-none focus:border-blue-500 placeholder-zinc-500"
        />
      </div>

      {/* Categories List */}
      {filteredCategories.length === 0 ? (
        <div className="text-center py-6 text-zinc-500 text-xs font-medium">
          Nessun ingrediente corrisponde alla ricerca.
        </div>
      ) : (
        <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
          {filteredCategories.map((cat) => (
            <div key={cat.category} className="space-y-2">
              <h4 className="text-[10px] uppercase font-bold tracking-wider text-blue-400 bg-zinc-900/80 px-2.5 py-1 rounded-md border border-zinc-800/40">
                {cat.category}
              </h4>
              <div className="divide-y divide-zinc-800/60">
                {cat.items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => onToggleItem(cat.category, item.id)}
                    id={`shopping-item-btn-${item.id}`}
                    className="w-full flex items-center justify-between py-2.5 text-left group hover:bg-[#0a0a0c]/60 rounded-lg px-2 transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-blue-400 shrink-0">
                        {item.checked ? (
                          <CheckSquare className="w-4.5 h-4.5" />
                        ) : (
                          <Square className="w-4.5 h-4.5 text-zinc-600 group-hover:text-blue-400" />
                        )}
                      </span>
                      <span
                        className={`text-xs font-medium transition-all ${
                          item.checked 
                            ? "line-through text-zinc-500 decoration-zinc-700" 
                            : "text-zinc-200"
                        }`}
                      >
                        {item.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 pl-2">
                      <span className="text-[10px] px-1.5 py-0.5 bg-zinc-900 rounded text-zinc-400 font-medium border border-zinc-800">
                        {item.quantity}
                      </span>
                      <span className="text-xs font-bold text-zinc-300">
                        €{item.estimatedPrice.toFixed(2)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
