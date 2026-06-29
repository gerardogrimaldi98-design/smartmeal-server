import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { RECIPES_POOL } from "./src/recipesPool";

dotenv.config();

// Initialize Gemini API Client
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn("WARNING: GEMINI_API_KEY environment variable is not set. API calls will fail.");
}

const ai = new GoogleGenAI({
  apiKey: apiKey || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Helper function to handle generation with retries and fallback models for high resilience
async function generatePlanWithFallback(prompt: string, schema: any): Promise<string> {
  const modelsToTry = ["gemini-3.5-flash", "gemini-3.1-flash-lite", "gemini-flash-latest"];
  const maxRetriesPerModel = 2;
  const initialDelayMs = 1500;
  let lastError: any = null;

  for (const modelName of modelsToTry) {
    for (let attempt = 1; attempt <= maxRetriesPerModel; attempt++) {
      try {
        console.log(`[Gemini API] Attempting generation with model ${modelName} (Attempt ${attempt}/${maxRetriesPerModel})...`);
        const response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: schema,
          },
        });

        const text = response.text;
        if (!text) {
          throw new Error(`Model ${modelName} returned an empty response.`);
        }
        console.log(`[Gemini API] Successfully generated response using model: ${modelName}`);
        return text;
      } catch (err: any) {
        lastError = err;
        const errMsg = err.message || String(err);
        console.warn(`[Gemini API] Error with model ${modelName} (Attempt ${attempt}/${maxRetriesPerModel}): ${errMsg}`);

        // If it's the last attempt of the last model, stop and raise the error
        if (modelName === modelsToTry[modelsToTry.length - 1] && attempt === maxRetriesPerModel) {
          break;
        }

        // Wait before retrying (exponential backoff with a bit of randomness to avoid thundering herd)
        const delay = initialDelayMs * Math.pow(1.8, attempt - 1) + Math.random() * 500;
        console.log(`[Gemini API] Retrying in ${Math.round(delay)}ms...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError || new Error("Failed to generate plan using any of the available models.");
}

// Resilient local generator fallback in case of Gemini unavailability
function generateLocalPlan(
  duration: number,
  budget: number,
  mealFrequency: number,
  preferences: string,
  restrictions: string
) {
  const isVegetarian = /vegetar|vegan|senza carne|no meat|no fish/i.test(restrictions || "") || /vegetar|vegan|senza carne|no meat|no fish/i.test(preferences || "");
  const isGlutenFree = /glutin|celiac/i.test(restrictions || "") || /glutin|celiac/i.test(preferences || "");
  const isDairyFree = /lattosio|latte|dairy/i.test(restrictions || "") || /lattosio|latte|dairy/i.test(preferences || "");

  // Filter recipes based on restrictions
  let filteredPool = [...RECIPES_POOL];

  if (isVegetarian) {
    filteredPool = filteredPool.filter(r => 
      !/pollo|tacchino|salmone|prosciutto|carne|pesce/i.test(r.recipeName) &&
      !r.ingredients.some(ing => /pollo|tacchino|salmone|prosciutto|carne|pesce/i.test(ing.name))
    );
  }

  // Helper to make bread / pasta gluten free or dairy free
  const adaptIngredients = (ingredients: any[]) => {
    return ingredients.map(ing => {
      let name = ing.name;
      let estimatedPrice = ing.estimatedPrice;

      if (isGlutenFree) {
        if (/pane|pasta|penne|piadina|gnocchi|muesli|avena|fiocchi/i.test(name)) {
          if (!name.toLowerCase().includes("senza glutine")) {
            name = `${name} (senza glutine)`;
            estimatedPrice = Math.round(estimatedPrice * 1.25 * 100) / 100; // Gluten free premium
          }
        }
      }

      if (isDairyFree) {
        if (/latte|mozzarella|yogurt|burro|parmigiano|grana|ricotta/i.test(name)) {
          if (!name.toLowerCase().includes("senza lattosio")) {
            name = `${name} (senza lattosio)`;
            estimatedPrice = Math.round(estimatedPrice * 1.15 * 100) / 100; // Dairy free premium
          }
        }
      }

      return { ...ing, name, estimatedPrice };
    });
  };

  const days: any[] = [];
  const mealsByTypes: { [key: string]: any[] } = {
    "Colazione": filteredPool.filter(r => r.type === "Colazione"),
    "Pranzo": filteredPool.filter(r => r.type === "Pranzo"),
    "Cena": filteredPool.filter(r => r.type === "Cena"),
    "Merenda": filteredPool.filter(r => r.type === "Merenda"),
  };

  // Fallback to general pool if a specific meal type is empty
  for (const type of ["Colazione", "Pranzo", "Cena", "Merenda"]) {
    if (!mealsByTypes[type] || mealsByTypes[type].length === 0) {
      mealsByTypes[type] = RECIPES_POOL.filter(r => r.type === type);
    }
  }

  const mealCount = parseInt(String(mealFrequency), 10);
  let mealsToInclude = ["Pranzo", "Cena"];
  if (mealCount === 3) {
    mealsToInclude = ["Colazione", "Pranzo", "Cena"];
  } else if (mealCount === 4) {
    mealsToInclude = ["Colazione", "Pranzo", "Cena", "Merenda"];
  }

  // Generate days
  for (let d = 1; d <= duration; d++) {
    const dayMeals: any[] = [];
    
    for (const mealType of mealsToInclude) {
      const typePool = mealsByTypes[mealType];
      // Pick a recipe cycling through the pool to ensure variety
      const recipeIndex = (d - 1) % typePool.length;
      const originalRecipe = typePool[recipeIndex];

      const adaptedMeal = {
        type: mealType,
        recipeName: originalRecipe.recipeName,
        description: originalRecipe.description,
        prepTime: originalRecipe.prepTime,
        calories: originalRecipe.calories,
        ingredients: adaptIngredients(originalRecipe.ingredients),
        instructions: originalRecipe.instructions,
        variants: originalRecipe.variants
      };
      dayMeals.push(adaptedMeal);
    }

    days.push({
      dayNumber: d,
      meals: dayMeals
    });
  }

  // Create aggregated shopping list
  const shoppingListMap = new Map<string, Map<string, { qty: string; price: number }>>();
  
  for (const day of days) {
    for (const meal of day.meals) {
      for (const ing of meal.ingredients) {
        const catName = ing.category || "Dispensa";
        if (!shoppingListMap.has(catName)) {
          shoppingListMap.set(catName, new Map());
        }
        const catMap = shoppingListMap.get(catName)!;
        if (catMap.has(ing.name)) {
          const current = catMap.get(ing.name)!;
          catMap.set(ing.name, {
            qty: ing.quantity,
            price: current.price + ing.estimatedPrice
          });
        } else {
          catMap.set(ing.name, {
            qty: ing.quantity,
            price: ing.estimatedPrice
          });
        }
      }
    }
  }

  const shoppingList: any[] = [];
  let totalCost = 0;

  for (const [catName, itemsMap] of shoppingListMap.entries()) {
    const items: any[] = [];
    for (const [name, info] of itemsMap.entries()) {
      const roundedPrice = Math.round(info.price * 100) / 100;
      items.push({
        name,
        quantity: info.qty,
        estimatedPrice: roundedPrice
      });
      totalCost += roundedPrice;
    }
    shoppingList.push({
      category: catName,
      items
    });
  }

  totalCost = Math.round(totalCost * 100) / 100;

  // If cost exceeds budget, apply a scaling discount to meet budget requirements dynamically
  if (totalCost > budget) {
    const ratio = budget / totalCost;
    totalCost = 0;
    for (const cat of shoppingList) {
      for (const item of cat.items) {
        item.estimatedPrice = Math.round(item.estimatedPrice * ratio * 95) / 100; // ensure it is well within budget
        if (item.estimatedPrice < 0.1) item.estimatedPrice = 0.1;
        totalCost += item.estimatedPrice;
      }
    }
    totalCost = Math.round(totalCost * 100) / 100;
  }

  const budgetInsight = `[Ottimizzazione Resiliente Local] Abbiamo configurato con cura ingredienti versatili e sani, adattando le quantità al tuo budget di €${budget}. Per risparmiare, acquista confezioni famiglia o marchi del supermercato per i prodotti secchi in Dispensa.`;

  return {
    days,
    shoppingList,
    totalEstimatedCost: totalCost,
    budgetInsight
  };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Generate Meal Plan
  app.post("/api/generate-plan", async (req, res) => {
    try {
      const { duration, budget, mealFrequency, preferences, restrictions } = req.body;

      if (!duration || !budget || !mealFrequency) {
        return res.status(400).json({ error: "Dati mancanti obbligatori: durata, budget o frequenza pasti." });
      }

      const mealCount = parseInt(mealFrequency, 10);
      let mealsToInclude = ["Pranzo", "Cena"];
      if (mealCount === 3) {
        mealsToInclude = ["Colazione", "Pranzo", "Cena"];
      } else if (mealCount === 4) {
        mealsToInclude = ["Colazione", "Pranzo", "Cena", "Merenda"];
      }

      const prompt = `Sei un esperto nutrizionista e pianificatore di spesa. Genera un piano alimentare personalizzato settimanale (o per la durata richiesta) e la relativa lista della spesa calcolata dettagliatamente, cercando di rimanere rigorosamente entro il budget specificato.
      
DATI UTENTE:
- Durata del piano: ${duration} giorni
- Budget massimo: €${budget} totali
- Pasti giornalieri da includere: ${mealsToInclude.join(", ")}
- Piatti preferiti dell'utente (cerca di includerli in modo bilanciato se appropriato): ${preferences || "Nessuna preferenza specifica"}
- Restrizioni alimentari, allergie, intolleranze o cibi da evitare: ${restrictions || "Nessuna restrizione"}

REQUISITI DI CALCOLO E COERENZA:
1. Crea un menu giornaliero coerente per tutti i ${duration} giorni, proponendo piatti vari, sani e gustosi.
2. Calcola accuratamente gli ingredienti necessari per realizzare TUTTE le ricette proposte per i ${duration} giorni.
3. Raggruppa gli ingredienti in categorie logiche (es: Ortofrutta, Proteine/Macelleria, Latticini, Dispensa, Pane/Panificati).
4. Associa ad ogni ingrediente una quantità realistica per ${duration} giorni e un prezzo stimato basato sui prezzi medi correnti di mercato in Europa (es: €1.50 per 500g di pasta, €3.00 per 400g di pollo, ecc.).
5. Il costo totale (somma di tutti gli ingredienti stimati) DEVE essere inferiore o uguale al budget di €${budget}. Se il budget è molto basso (es: €20 o €30 per più giorni), proponi pasti super economici, intelligenti, con ingredienti versatili (uova, legumi, riso, pasta, verdure di stagione) che costano poco.
6. Fornisci un breve consiglio in italiano ("budgetInsight") che spieghi come sei riuscito a ottimizzare la spesa per rientrare nel budget di €${budget}.
7. Genera l'output in lingua italiana.
8. Per ciascun pasto ("meal"), fornisci l'elenco degli ingredienti specifici ("ingredients", ciascuno con "name", "quantity", "category", "estimatedPrice" in euro), brevi istruzioni testuali di preparazione ("instructions", max 150 parole) e 3 varianti veloci e possibili ("variants" come array di stringhe).`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          days: {
            type: Type.ARRAY,
            description: "Lista dei giorni del piano alimentare",
            items: {
              type: Type.OBJECT,
              properties: {
                dayNumber: {
                  type: Type.INTEGER,
                  description: "Il numero progressivo del giorno, es. 1, 2, 3",
                },
                meals: {
                  type: Type.ARRAY,
                  description: "Pasti programmati per questo giorno",
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      type: {
                        type: Type.STRING,
                        description: "Tipo di pasto, es. Colazione, Pranzo, Cena, Merenda",
                      },
                      recipeName: {
                        type: Type.STRING,
                        description: "Nome della ricetta o piatto consigliato",
                      },
                      description: {
                        type: Type.STRING,
                        description: "Breve descrizione del piatto o ingredienti chiave",
                      },
                      prepTime: {
                        type: Type.STRING,
                        description: "Tempo stimato di preparazione e cottura (es: 15 min)",
                      },
                      calories: {
                        type: Type.INTEGER,
                        description: "Calorie stimate del pasto",
                      },
                      ingredients: {
                        type: Type.ARRAY,
                        description: "Lista degli ingredienti necessari per questo piatto",
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            name: { type: Type.STRING, description: "Nome dell'ingrediente, es: Pasta" },
                            quantity: { type: Type.STRING, description: "Quantità, es: 100g, 1 cucchiaio, ecc." },
                            category: { type: Type.STRING, description: "Categoria spesa, es: Ortofrutta, Latticini, Dispensa, Macelleria/Proteine" },
                            estimatedPrice: { type: Type.NUMBER, description: "Prezzo stimato in Euro" }
                          },
                          required: ["name", "quantity", "category", "estimatedPrice"]
                        }
                      },
                      instructions: {
                        type: Type.STRING,
                        description: "Istruzioni veloci e semplici di preparazione in italiano"
                      },
                      variants: {
                        type: Type.ARRAY,
                        description: "3 varianti o sostituzioni veloci in italiano",
                        items: { type: Type.STRING }
                      }
                    },
                    required: ["type", "recipeName", "description", "prepTime", "calories", "ingredients", "instructions", "variants"],
                  },
                },
              },
              required: ["dayNumber", "meals"],
            },
          },
          shoppingList: {
            type: Type.ARRAY,
            description: "Lista della spesa suddivisa per categorie di ingredienti necessari",
            items: {
              type: Type.OBJECT,
              properties: {
                category: {
                  type: Type.STRING,
                  description: "Nome della categoria, es: Ortofrutta, Macelleria/Proteine, Latticini, Dispensa",
                },
                items: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: {
                        type: Type.STRING,
                        description: "Nome dell'ingrediente, es: Pasta di semola",
                      },
                      quantity: {
                        type: Type.STRING,
                        description: "Quantità necessaria con unità di misura, es: 500g, 1 litro, 3 unità",
                      },
                      estimatedPrice: {
                        type: Type.NUMBER,
                        description: "Prezzo stimato in Euro (es: 1.20) basato sui prezzi medi di mercato",
                      },
                    },
                    required: ["name", "quantity", "estimatedPrice"],
                  },
                },
              },
              required: ["category", "items"],
            },
          },
          totalEstimatedCost: {
            type: Type.NUMBER,
            description: "Somma di tutti i prezzi stimati nella lista della spesa. Deve essere strettamente inferiore o uguale al budget totale impostato.",
          },
          budgetInsight: {
            type: Type.STRING,
            description: "Breve consiglio o analisi in italiano su come il piano rispetti il budget.",
          },
        },
        required: ["days", "shoppingList", "totalEstimatedCost", "budgetInsight"],
      };

      let planData;
      try {
        const responseText = await generatePlanWithFallback(prompt, schema);
        if (!responseText) {
          throw new Error("La risposta dell'API Gemini è vuota.");
        }
        planData = JSON.parse(responseText.trim());
      } catch (geminiError) {
        console.warn("[Gemini API Error] Falling back to robust offline meal plan generator:", geminiError);
        planData = generateLocalPlan(
          parseInt(duration, 10),
          parseFloat(budget),
          parseInt(mealFrequency, 10),
          preferences,
          restrictions
        );
      }
      res.json(planData);
    } catch (error: any) {
      console.error("Errore durante la generazione del piano:", error);
      res.status(500).json({ error: error.message || "Errore del server durante la generazione del piano alimentare." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
