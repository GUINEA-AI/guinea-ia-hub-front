import { z } from "zod";

// Champs communs des formulaires publics (`PublicFormInput` du backend), invisibles pour l'utilisateur.

const optional = (max: number) =>
  z
    .string()
    .max(max)
    .transform((value) => value || undefined);

/** À étaler dans le schéma d'un formulaire public. */
export const publicFormShape = {
  /** Champ piège, hors écran : un robot le remplit, le backend écarte alors la demande. */
  website: optional(200),
  /** Jeton du captcha, quand un captcha est configuré. */
  captchaToken: optional(4096),
};

export const publicFormDefaults = { website: "", captchaToken: "" };
