import { hasLocale, type Locale } from "next-intl";
import { routing } from "./routing";

/**
 * Langue lue dans une valeur venue du client (segment d'URL, argument d'une Server Action) :
 * une valeur inconnue retombe sur la langue par défaut.
 */
export function toLocale(value: unknown): Locale {
  return typeof value === "string" && hasLocale(routing.locales, value)
    ? value
    : routing.defaultLocale;
}
