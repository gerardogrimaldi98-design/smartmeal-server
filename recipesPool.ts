import { Meal } from "./types";

export const RECIPES_POOL: Omit<Meal, "id">[] = [
  // COLAZIONI (Breakfasts)
  {
    type: "Colazione",
    recipeName: "Pancake all'Avena con Miele",
    description: "Soffici pancake preparati con farina d'avena, albume d'uovo, un goccio di latte e guarniti con miele e frutti di bosco.",
    prepTime: "10 min",
    calories: 280,
    ingredients: [
      { name: "Farina d'avena", quantity: "50g", category: "Dispensa", estimatedPrice: 0.30 },
      { name: "Albume d'uovo", quantity: "100ml", category: "Latticini", estimatedPrice: 0.60 },
      { name: "Latte parzialmente scremato", quantity: "50ml", category: "Latticini", estimatedPrice: 0.10 },
      { name: "Miele", quantity: "15g", category: "Dispensa", estimatedPrice: 0.20 },
      { name: "Frutti di bosco", quantity: "30g", category: "Ortofrutta", estimatedPrice: 0.50 }
    ],
    instructions: "Mescola la farina d'avena con gli albumi e il latte fino a ottenere una pastella liscia. Scalda una padella antiaderente e versa un mestolo di pastella. Cuoci 2 minuti per lato. Servi con miele e frutti di bosco in cima.",
    variants: [
      "Usa sciroppo d'acero al posto del miele",
      "Aggiungi 10g di gocce di cioccolato fondente nella pastella",
      "Sostituisci i frutti di bosco con mezza banana a fette"
    ]
  },
  {
    type: "Colazione",
    recipeName: "Yogurt Greco con Muesli e Noci",
    description: "Yogurt greco bianco naturale 0% grassi, arricchito con muesli croccante ai cereali, gherigli di noce e un filo di miele.",
    prepTime: "5 min",
    calories: 250,
    ingredients: [
      { name: "Yogurt greco 0%", quantity: "150g", category: "Latticini", estimatedPrice: 1.10 },
      { name: "Muesli ai cereali", quantity: "30g", category: "Dispensa", estimatedPrice: 0.25 },
      { name: "Noci sgusciate", quantity: "15g", category: "Dispensa", estimatedPrice: 0.45 },
      { name: "Miele", quantity: "10g", category: "Dispensa", estimatedPrice: 0.15 }
    ],
    instructions: "Versa lo yogurt greco in una ciotola. Aggiungi il muesli croccante, le noci spezzettate e infine guarnisci con un filo di miele.",
    variants: [
      "Usa yogurt di soia per una versione 100% vegetale",
      "Aggiungi cannella in polvere per un aroma intenso",
      "Sostituisci le noci con mandorle affettate"
    ]
  },
  {
    type: "Colazione",
    recipeName: "Avocado Toast con Uovo in Camicia",
    description: "Pane integrale tostato, crema di avocado fresco condito con limone e sale, sormontato da un uovo in camicia dal tuorlo colante.",
    prepTime: "12 min",
    calories: 320,
    ingredients: [
      { name: "Pane integrale", quantity: "2 fette", category: "Pane/Panificati", estimatedPrice: 0.40 },
      { name: "Avocado maturo", quantity: "1/2 unità", category: "Ortofrutta", estimatedPrice: 0.90 },
      { name: "Uovo fresco", quantity: "1 unità", category: "Latticini", estimatedPrice: 0.30 },
      { name: "Succo di limone", quantity: "10ml", category: "Ortofrutta", estimatedPrice: 0.05 }
    ],
    instructions: "Tosta le fette di pane. Schiaccia l'avocado con una forchetta aggiungendo limone, sale e pepe. Cuoci l'uovo in acqua bollente leggermente acidulata per 3 minuti. Spalma l'avocado sul pane e adagia l'uovo sopra.",
    variants: [
      "Aggiungi una fetta di salmone affumicato",
      "Usa uovo sodo a fette invece dell'uovo in camicia per semplicità",
      "Guarnisci con semi di sesamo o di chia"
    ]
  },
  {
    type: "Colazione",
    recipeName: "Porridge Caldo all'Inglese",
    description: "Fiocchi d'avena cotti lentamente nel latte (o bevanda vegetale) fino a consistenza cremosa, arricchiti con mela a cubetti e cannella.",
    prepTime: "8 min",
    calories: 290,
    ingredients: [
      { name: "Fiocchi d'avena", quantity: "45g", category: "Dispensa", estimatedPrice: 0.25 },
      { name: "Latte parzialmente scremato", quantity: "150ml", category: "Latticini", estimatedPrice: 0.30 },
      { name: "Mela", quantity: "1/2 unità", category: "Ortofrutta", estimatedPrice: 0.25 },
      { name: "Cannella in polvere", quantity: "1g", category: "Dispensa", estimatedPrice: 0.05 }
    ],
    instructions: "In un pentolino unisci fiocchi d'avena e latte. Cuoci a fuoco lento per 5 minuti mescolando costantemente. Aggiungi la mela a pezzettini negli ultimi minuti. Spolvera di cannella prima di servire.",
    variants: [
      "Usa latte di mandorla per un sapore più dolce",
      "Aggiungi un cucchiaino di burro d'arachidi a fine cottura",
      "Usa pera e cacao amaro al posto di mela e cannella"
    ]
  },

  // PRANZI E CENE - PRIMI PIATTI (Pasta, riso, vellutate)
  {
    type: "Pranzo",
    recipeName: "Penne all'Arrabbiata con Pomodoro",
    description: "Penne rigate saltate in padella con sugo piccante di pomodori pelati, aglio, peperoncino fresco e prezzemolo.",
    prepTime: "15 min",
    calories: 410,
    ingredients: [
      { name: "Penne rigate", quantity: "80g", category: "Dispensa", estimatedPrice: 0.20 },
      { name: "Pomodori pelati", quantity: "150g", category: "Dispensa", estimatedPrice: 0.40 },
      { name: "Aglio", quantity: "1 spicchio", category: "Ortofrutta", estimatedPrice: 0.05 },
      { name: "Peperoncino fresco", quantity: "1 unità", category: "Ortofrutta", estimatedPrice: 0.15 },
      { name: "Olio extravergine d'oliva", quantity: "10ml", category: "Dispensa", estimatedPrice: 0.15 }
    ],
    instructions: "Lessa la pasta in acqua salata. In una padella scalda l'olio con aglio e peperoncino. Aggiungi i pelati e cuoci per 10 minuti. Scola la pasta al dente e saltala nel sugo. Guarnisci con prezzemolo fresco.",
    variants: [
      "Aggiungi olive nere e capperi per un tocco mediterraneo",
      "Usa pasta integrale per un maggiore apporto di fibre",
      "Spolvera con pecorino romano grattugiato a fine cottura"
    ]
  },
  {
    type: "Pranzo",
    recipeName: "Risotto allo Zafferano Cremoso",
    description: "Classico risotto alla milanese sfumato con vino bianco, cotto con brodo vegetale e profumato con zafferano in pistilli o polvere.",
    prepTime: "25 min",
    calories: 450,
    ingredients: [
      { name: "Riso Carnaroli", quantity: "80g", category: "Dispensa", estimatedPrice: 0.35 },
      { name: "Zafferano in polvere", quantity: "1 bustina", category: "Dispensa", estimatedPrice: 0.80 },
      { name: "Cipolla bianca", quantity: "1/4 unità", category: "Ortofrutta", estimatedPrice: 0.10 },
      { name: "Vino bianco", quantity: "30ml", category: "Dispensa", estimatedPrice: 0.20 },
      { name: "Parmigiano Reggiano", quantity: "15g", category: "Latticini", estimatedPrice: 0.40 },
      { name: "Burro", quantity: "10g", category: "Latticini", estimatedPrice: 0.12 }
    ],
    instructions: "Tosta il riso con la cipolla tritata e un velo d'olio. Sfuma con il vino bianco. Aggiungi il brodo bollente poco alla volta. A metà cottura sciogli lo zafferano. Manteca fuori dal fuoco con burro freddo e parmigiano.",
    variants: [
      "Aggiungi zucchine grattugiate a inizio cottura",
      "Manteca con formaggio spalmabile light invece del burro per una versione più leggera",
      "Sostituisci il riso con orzo o farro perlato"
    ]
  },
  {
    type: "Cena",
    recipeName: "Vellutata di Zucca con Crostini",
    description: "Delicata crema di zucca e patate profumata al rosmarino, servita caldissima con crostini di pane integrale tostati e un filo d'olio a crudo.",
    prepTime: "20 min",
    calories: 260,
    ingredients: [
      { name: "Zucca fresca", quantity: "250g", category: "Ortofrutta", estimatedPrice: 0.70 },
      { name: "Patate", quantity: "100g", category: "Ortofrutta", estimatedPrice: 0.15 },
      { name: "Pane integrale", quantity: "1 fetta", category: "Pane/Panificati", estimatedPrice: 0.20 },
      { name: "Olio extravergine d'oliva", quantity: "10ml", category: "Dispensa", estimatedPrice: 0.15 },
      { name: "Rosmarino", quantity: "1 rametto", category: "Ortofrutta", estimatedPrice: 0.10 }
    ],
    instructions: "Taglia zucca e patata a cubetti. Cuoci in pentola coprendo con acqua calda o brodo vegetale per 15 minuti insieme al rosmarino. Rimuovi il rosmarino e frulla col frullatore a immersione. Servi con dadini di pane tostato.",
    variants: [
      "Aggiungi un cucchiaio di ricotta per renderla super vellutata",
      "Guarnisci con semi di zucca tostati",
      "Aggiungi dello zenzero fresco grattugiato per una nota pungente"
    ]
  },
  {
    type: "Pranzo",
    recipeName: "Gnocchi alla Sorrentina con Mozzarella",
    description: "Gnocchi di patate cotti nel sugo di pomodoro fresco e basilico, passati al forno con mozzarella filante e parmigiano grattugiato.",
    prepTime: "18 min",
    calories: 480,
    ingredients: [
      { name: "Gnocchi di patate", quantity: "150g", category: "Dispensa", estimatedPrice: 0.60 },
      { name: "Passata di pomodoro", quantity: "100g", category: "Dispensa", estimatedPrice: 0.30 },
      { name: "Mozzarella vaccina", quantity: "60g", category: "Latticini", estimatedPrice: 0.70 },
      { name: "Parmigiano Reggiano", quantity: "10g", category: "Latticini", estimatedPrice: 0.25 },
      { name: "Basilico fresco", quantity: "3 foglie", category: "Ortofrutta", estimatedPrice: 0.10 }
    ],
    instructions: "Lessa gli gnocchi. In una terrina condisci gli gnocchi cotti con la passata scaldata. Copri con la mozzarella a dadini, parmigiano e basilico. Passa al forno sotto al grill per 5 minuti fino a sciogliere il formaggio.",
    variants: [
      "Usa gnocchi di zucca o di spinaci per variare",
      "Usa mozzarella senza lattosio in caso di intolleranza",
      "Aggiungi una spolverata di origano essiccato"
    ]
  },

  // PRANZI E CENE - SECONDI PIATTI (Proteine)
  {
    type: "Cena",
    recipeName: "Petto di Pollo Grigliato con Zucchine",
    description: "Sottili fettine di petto di pollo marinate al limone ed erbe aromatiche, grigliate e servite con zucchine alla piastra condite con aglio e menta.",
    prepTime: "15 min",
    calories: 290,
    ingredients: [
      { name: "Petto di pollo", quantity: "150g", category: "Macelleria/Proteine", estimatedPrice: 1.50 },
      { name: "Zucchine fresche", quantity: "150g", category: "Ortofrutta", estimatedPrice: 0.40 },
      { name: "Limone", quantity: "1/2 unità", category: "Ortofrutta", estimatedPrice: 0.15 },
      { name: "Olio extravergine d'oliva", quantity: "10ml", category: "Dispensa", estimatedPrice: 0.15 }
    ],
    instructions: "Marina il pollo con succo di limone ed erbe per 10 minuti. Taglia le zucchine a fette sottili per lungo. Griglia sia il pollo che le zucchine su una piastra caldissima. Condisci con olio e sale a crudo.",
    variants: [
      "Sostituisci il pollo con fette di tacchino",
      "Usa melanzane o peperoni al posto delle zucchine",
      "Aggiungi paprika dolce sul pollo per dare un tocco speziato"
    ]
  },
  {
    type: "Cena",
    recipeName: "Filetto di Salmone al Vapore con Spinaci",
    description: "Trancio di salmone cotto al vapore (morbido e succoso) accompagnato da spinaci novelli saltati leggermente in padella con un filo d'olio.",
    prepTime: "15 min",
    calories: 380,
    ingredients: [
      { name: "Trancio di salmone", quantity: "120g", category: "Macelleria/Proteine", estimatedPrice: 2.80 },
      { name: "Spinaci freschi", quantity: "150g", category: "Ortofrutta", estimatedPrice: 0.65 },
      { name: "Olio extravergine d'oliva", quantity: "5ml", category: "Dispensa", estimatedPrice: 0.08 }
    ],
    instructions: "Cuoci il salmone al vapore per circa 8-10 minuti (deve rimanere rosato all'interno). Salti gli spinaci in una padella con un goccio d'olio e un pizzico di sale per 3 minuti finché non appassiscono. Impiatta.",
    variants: [
      "Usa filetto di merluzzo o platessa per un'opzione super economica",
      "Aggiungi pinoli tostati e uvetta agli spinaci",
      "Accompagna con patate lesse a cubetti"
    ]
  },
  {
    type: "Cena",
    recipeName: "Frittata di Spinaci e Parmigiano",
    description: "Saporita frittata preparata al forno con uova fresche biologiche, spinaci già cotti, parmigiano grattugiato e un pizzico di pepe nero.",
    prepTime: "15 min",
    calories: 270,
    ingredients: [
      { name: "Uova fresche", quantity: "2 unità", category: "Latticini", estimatedPrice: 0.60 },
      { name: "Spinaci già cotti", quantity: "80g", category: "Ortofrutta", estimatedPrice: 0.35 },
      { name: "Parmigiano Reggiano", quantity: "15g", category: "Latticini", estimatedPrice: 0.40 },
      { name: "Olio extravergine d'oliva", quantity: "5ml", category: "Dispensa", estimatedPrice: 0.08 }
    ],
    instructions: "Sbatti le uova in una ciotola con parmigiano, sale e pepe. Strizza bene gli spinaci cotti e sminuzzali, poi uniscili alle uova. Versa in una teglia foderata di carta forno e cuoci a 180°C per 12 minuti.",
    variants: [
      "Aggiungi ricotta nell'impasto per renderla soffice come un soufflé",
      "Sostituisci gli spinaci con zucchine a julienne o asparagi",
      "Cuoci in padella antiaderente girandola a metà cottura"
    ]
  },
  {
    type: "Cena",
    recipeName: "Hamburger di Ceci Fatto in Casa",
    description: "Delizioso burger vegetale preparato frullando ceci cotti, carote grattugiate, pangrattato ed erbe aromatiche, cotto alla piastra.",
    prepTime: "18 min",
    calories: 290,
    ingredients: [
      { name: "Ceci cotti in scatola", quantity: "150g", category: "Dispensa", estimatedPrice: 0.45 },
      { name: "Carote", quantity: "50g", category: "Ortofrutta", estimatedPrice: 0.10 },
      { name: "Pangrattato", quantity: "20g", category: "Pane/Panificati", estimatedPrice: 0.10 },
      { name: "Prezzemolo fresco", quantity: "2g", category: "Ortofrutta", estimatedPrice: 0.05 },
      { name: "Insalata mista", quantity: "50g", category: "Ortofrutta", estimatedPrice: 0.30 }
    ],
    instructions: "Frulla i ceci scolati con la carota a pezzi, prezzemolo e sale. Regola la consistenza con il pangrattato. Forma un burger compatto con le mani. Cuoci alla piastra 4 minuti per lato. Servi con insalata mista.",
    variants: [
      "Usa fagioli rossi o lenticchie al posto dei ceci",
      "Aggiungi un pizzico di cumino o curry nell'impasto",
      "Servi all'interno di un panino integrale con pomodoro a fette"
    ]
  },

  // PIATTI UNICI E VELOCI
  {
    type: "Pranzo",
    recipeName: "Insalata Caprese con Pane Integrale",
    description: "Insalata fresca di pomodori ramati e mozzarella di bufala campana (o fior di latte), condita con olio extravergine d'oliva, origano e basilico fresco.",
    prepTime: "5 min",
    calories: 360,
    ingredients: [
      { name: "Mozzarella fior di latte", quantity: "100g", category: "Latticini", estimatedPrice: 1.10 },
      { name: "Pomodori ramati", quantity: "150g", category: "Ortofrutta", estimatedPrice: 0.45 },
      { name: "Pane integrale", quantity: "2 fette", category: "Pane/Panificati", estimatedPrice: 0.40 },
      { name: "Basilico fresco", quantity: "4 foglie", category: "Ortofrutta", estimatedPrice: 0.10 },
      { name: "Olio extravergine d'oliva", quantity: "10ml", category: "Dispensa", estimatedPrice: 0.15 }
    ],
    instructions: "Affetta pomodori e mozzarella a fette regolari. Adagiale alternate su un piatto da portata. Cospargi di sale, origano fresco e foglie di basilico. Irrora con l'olio e accompagna con fette di pane tostato.",
    variants: [
      "Aggiungi olive taggiasche o capperi dissalati",
      "Usa pomodorini ciliegino e bocconcini di mozzarella",
      "Aggiungi rucola fresca sul fondo del piatto"
    ]
  },
  {
    type: "Pranzo",
    recipeName: "Piadina Integrale Prosciutto e Rucola",
    description: "Piadina integrale artigianale riscaldata alla piastra, farcita con prosciutto crudo di Parma sgrassato, rucola fresca e scaglie di grana.",
    prepTime: "6 min",
    calories: 390,
    ingredients: [
      { name: "Piadina integrale", quantity: "1 unità", category: "Pane/Panificati", estimatedPrice: 0.60 },
      { name: "Prosciutto crudo", quantity: "50g", category: "Macelleria/Proteine", estimatedPrice: 1.40 },
      { name: "Rucola fresca", quantity: "20g", category: "Ortofrutta", estimatedPrice: 0.30 },
      { name: "Grana Padano a scaglie", quantity: "15g", category: "Latticini", estimatedPrice: 0.40 }
    ],
    instructions: "Scalda la piadina su entrambi i lati in una padella ben calda. Farcisci a fuoco spento stendendo le fette di prosciutto crudo, la rucola lavata e le scaglie di Grana Padano. Piega a metà e servi calda.",
    variants: [
      "Sostituisci il prosciutto con petto di pollo piastrato o bresaola",
      "Spalma un velo di ricotta o formaggio fresco spalmabile sulla piadina",
      "Aggiungi pomodori a fette all'interno"
    ]
  },

  // MERENDE (Snacks)
  {
    type: "Merenda",
    recipeName: "Mela Fresca con Gherigli di Noce",
    description: "Una mela croccante e dolce di stagione accoppiata con una manciata di gherigli di noce ricchi di grassi sani.",
    prepTime: "3 min",
    calories: 140,
    ingredients: [
      { name: "Mela", quantity: "1 unità", category: "Ortofrutta", estimatedPrice: 0.40 },
      { name: "Noci sgusciate", quantity: "15g", category: "Dispensa", estimatedPrice: 0.45 }
    ],
    instructions: "Lava accuratamente la mela e tagliala a spicchi. Consumala insieme alle noci sgusciate per uno spuntino perfettamente bilanciato.",
    variants: [
      "Usa una pera o una banana al posto della mela",
      "Sostituisci le noci con mandorle o nocciole",
      "Aggiungi un pizzico di cannella sulla mela"
    ]
  },
  {
    type: "Merenda",
    recipeName: "Hummus di Ceci con Carote Baby",
    description: "Crema densa di ceci cotti frullati con tahina e limone, ideale per tuffare bastoncini di carote fresche e croccanti.",
    prepTime: "5 min",
    calories: 160,
    ingredients: [
      { name: "Ceci cotti", quantity: "80g", category: "Dispensa", estimatedPrice: 0.25 },
      { name: "Carote fresche", quantity: "100g", category: "Ortofrutta", estimatedPrice: 0.20 },
      { name: "Succo di limone", quantity: "5ml", category: "Ortofrutta", estimatedPrice: 0.02 }
    ],
    instructions: "Frulla i ceci scolati con limone, sale e un goccio d'acqua calda fino a consistenza vellutata. Pela le carote e tagliale a bastoncino. Servi l'hummus in ciotola con le carote a lato.",
    variants: [
      "Usa cetrioli o gambi di sedano al posto delle carote",
      "Aggiungi un pizzico di paprika o cumino sull'hummus",
      "Aggiungi un goccio d'olio extravergine d'oliva"
    ]
  }
];
