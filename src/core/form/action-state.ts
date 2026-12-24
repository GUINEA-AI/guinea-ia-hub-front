import type { FieldErrors } from "@/core/api/client";

/** Résultat d'une Server Action de formulaire (site public ou back-office). */
export type ActionState = {
  ok?: boolean;
  /** Message pour la région `aria-live` : succès, ou erreur affichable telle quelle. */
  message?: string;
  /** Erreurs à afficher sous les champs, `{ startsAt: "…" }`. */
  fieldErrors?: FieldErrors;
};
