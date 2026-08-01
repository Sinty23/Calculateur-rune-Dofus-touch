/**
 * Données de référence extraites du classeur "Brisage" (Dofus Touch).
 * bonus / poids : paramètres du calcul de brisage.
 * ba / pa / ra : prix par défaut des runes (kamas). null = rune inexistante à ce tier.
 */
const RUNE_CATEGORIES = [
  {
    category: "Principales",
    stats: [
      { id: "pa", stat: "PA", rune: "Ga Pa", bonus: 1, poids: 100, ba: 50000, pa: null, ra: null },
      { id: "pm", stat: "PM", rune: "Ga Pme", bonus: 1, poids: 90, ba: 40000, pa: null, ra: null },
      { id: "po", stat: "PO", rune: "Po", bonus: 1, poids: 51, ba: 11499, pa: null, ra: null },
      { id: "invocation", stat: "Invocation", rune: "Invo", bonus: 1, poids: 30, ba: 580, pa: null, ra: null },
    ],
  },
  {
    category: "Elémentaire",
    stats: [
      { id: "force", stat: "Force", rune: "Fo", bonus: 1, poids: 1, ba: 35, pa: 130, ra: 539 },
      { id: "intelligence", stat: "Intelligence", rune: "Ine", bonus: 1, poids: 1, ba: 15.5, pa: 75, ra: 222 },
      { id: "chance", stat: "Chance", rune: "Cha", bonus: 1, poids: 1, ba: 11.8, pa: 70, ra: 120 },
      { id: "agilite", stat: "Agilité", rune: "Age", bonus: 1, poids: 1, ba: 13, pa: 24, ra: 119 },
      { id: "vitalite", stat: "Vitalité", rune: "Vi", bonus: 5, poids: 1, ba: 38.5, pa: 155, ra: 390 },
      { id: "sagesse", stat: "Sagesse", rune: "Sa", bonus: 1, poids: 1, ba: 12, pa: 70, ra: 59 },
      { id: "initiative", stat: "Initiative", rune: "Ini", bonus: 10, poids: 1, ba: 65, pa: 350, ra: 1000 },
    ],
  },
  {
    category: "Dommages",
    stats: [
      { id: "dommages", stat: "Dommages", rune: "Do", bonus: 1, poids: 20, ba: 180, pa: null, ra: null },
      { id: "do_terre", stat: "Dommages Terre", rune: "Do terre", bonus: 1, poids: 5, ba: 280, pa: 500, ra: null },
      { id: "do_neutre", stat: "Dommages Neutre", rune: "Do Neutre", bonus: 1, poids: 5, ba: 119, pa: 177, ra: null },
      { id: "do_feu", stat: "Dommages Feu", rune: "Do Feu", bonus: 1, poids: 5, ba: 260, pa: 1444, ra: null },
      { id: "do_air", stat: "Dommages Air", rune: "Do Air", bonus: 1, poids: 5, ba: 255, pa: 1190, ra: null },
      { id: "do_eau", stat: "Dommages Eau", rune: "Do Eau", bonus: 1, poids: 5, ba: 540, pa: 1600, ra: null },
      { id: "do_poussee", stat: "Dommages Poussée", rune: "Do Pou", bonus: 1, poids: 5, ba: 643, pa: 1900, ra: null },
      { id: "do_crit", stat: "Dommages Crit", rune: "Do Cri", bonus: 1, poids: 5, ba: 411, pa: 2100, ra: null },
    ],
  },
  {
    category: "Utilitaires",
    stats: [
      { id: "pods", stat: "Pods", rune: "Pod", bonus: 10, poids: 2.5, ba: 18, pa: 70, ra: 250 },
      { id: "prospection", stat: "Prospection", rune: "Prospe", bonus: 1, poids: 3, ba: 35, pa: 97.7, ra: null },
      { id: "puissance", stat: "Puissance", rune: "Pui", bonus: 1, poids: 2, ba: 99, pa: 460, ra: 1864 },
      { id: "tacle", stat: "Tacle", rune: "Tac", bonus: 1, poids: 4, ba: 220, pa: 260, ra: null },
      { id: "fuite", stat: "Fuite", rune: "Fui", bonus: 1, poids: 4, ba: 20, pa: 150, ra: null },
      { id: "soin", stat: "Soin", rune: "So", bonus: 1, poids: 10, ba: 48, pa: 154, ra: null },
      { id: "critique", stat: "Critique", rune: "Cri", bonus: 1, poids: 10, ba: 70, pa: null, ra: null },
      { id: "retrait_pa", stat: "Retrait PA", rune: "Ret Pa", bonus: 1, poids: 7, ba: 280, pa: 1540, ra: null },
      { id: "retrait_pm", stat: "Retrait PM", rune: "Ret Pme", bonus: 1, poids: 7, ba: 75, pa: 287, ra: null },
    ],
  },
  {
    category: "Spéciales",
    stats: [
      { id: "chasse", stat: "Rune de chasse", rune: "chasse", bonus: 1, poids: 2, ba: 30, pa: null, ra: null },
    ],
  },
  {
    category: "Résistances",
    stats: [
      { id: "esquive_pa", stat: "Esquive PA", rune: "Ré Pa", bonus: 1, poids: 7, ba: 2439, pa: 4800, ra: null },
      { id: "esquive_pm", stat: "Esquive PM", rune: "Ré Pme", bonus: 1, poids: 7, ba: 1000, pa: 1778, ra: null },
      { id: "res_terre", stat: "Résistance Terre", rune: "Ré Terre", bonus: 1, poids: 2, ba: 145, pa: 310, ra: null },
      { id: "res_feu", stat: "Résistance Feu", rune: "Ré Feu", bonus: 1, poids: 2, ba: 12.9, pa: 75, ra: null },
      { id: "res_air", stat: "Résistance Air", rune: "Ré Air", bonus: 1, poids: 2, ba: 19, pa: 60, ra: null },
      { id: "res_eau", stat: "Résistance Eau", rune: "Ré Eau", bonus: 1, poids: 2, ba: 17.5, pa: 50, ra: null },
      { id: "res_neutre", stat: "Résistance Neutre", rune: "Ré Neutre", bonus: 1, poids: 2, ba: 336, pa: 877, ra: null },
      { id: "res_pct_terre", stat: "%Résistance Terre", rune: "Ré Per Terre", bonus: 1, poids: 6, ba: 1000, pa: null, ra: null },
      { id: "res_pct_feu", stat: "%Résistance Feu", rune: "Ré Per Feu", bonus: 1, poids: 6, ba: 866, pa: null, ra: null },
      { id: "res_pct_neutre", stat: "%Résistance Neutre", rune: "Ré Per Neutre", bonus: 1, poids: 6, ba: 500, pa: null, ra: null },
      { id: "res_pct_eau", stat: "%Résistance Eau", rune: "Ré Per Eau", bonus: 1, poids: 6, ba: 555, pa: null, ra: null },
      { id: "res_pct_air", stat: "%Résistance Air", rune: "Ré Per Air", bonus: 1, poids: 6, ba: 733, pa: null, ra: null },
      { id: "res_poussee", stat: "Résistance Poussée", rune: "Ré Pou", bonus: 1, poids: 2, ba: 320, pa: 600, ra: null },
      { id: "res_crit", stat: "Résistance Critique", rune: "Ré Cri", bonus: 1, poids: 2, ba: 345, pa: 1000, ra: null },
    ],
  },
];

// Table plate id -> définition, pour un accès rapide.
const RUNES_BY_ID = Object.fromEntries(
  RUNE_CATEGORIES.flatMap((cat) => cat.stats.map((s) => [s.id, s]))
);
