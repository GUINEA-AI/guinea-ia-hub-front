import type { Messages } from "next-intl";

export type ValueKey = keyof Messages["Values"];

/** Les cinq valeurs de Guinea IA, dans l'ordre d'affichage (Hero de l'accueil, page À propos). */
export const VALUE_KEYS: readonly ValueKey[] = [
  "accessible",
  "useful",
  "ethical",
  "responsible",
  "performance",
];
