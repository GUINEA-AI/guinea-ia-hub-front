// Formats de date en français, toujours à l'heure de Conakry (UTC+0), quel que soit le fuseau du serveur.
const LOCALE = "fr-FR";
export const TIME_ZONE = "Africa/Conakry";

const longDate = new Intl.DateTimeFormat(LOCALE, { timeZone: TIME_ZONE, dateStyle: "long" });
const time = new Intl.DateTimeFormat(LOCALE, {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
});
const parts = new Intl.DateTimeFormat(LOCALE, {
  timeZone: TIME_ZONE,
  day: "numeric",
  month: "short",
  year: "2-digit",
});
const calendarDay = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, dateStyle: "short" });

/** « 5 décembre 2026 » */
export function formatDate(iso: string): string {
  return longDate.format(new Date(iso));
}

/** « 5 décembre 2026 » sur une journée ou sans date de fin, « 23–24 janvier 2027 » sur plusieurs. */
export function formatDateRange(startIso: string, endIso: string | null): string {
  return longDate.formatRange(new Date(startIso), new Date(endIso ?? startIso));
}

/** « 09h30 » */
export function formatTime(iso: string): string {
  return time.format(new Date(iso)).replace(":", "h");
}

/** Jour, mois abrégé et année sur deux chiffres, pour le bloc date : `{ day: "5", month: "déc.", year: "26" }`. */
export function formatDateParts(iso: string): { day: string; month: string; year: string } {
  const values = Object.fromEntries(
    parts.formatToParts(new Date(iso)).map((part) => [part.type, part.value]),
  );
  return { day: values.day, month: values.month, year: values.year };
}

/** Nombre de jours calendaires couverts, bornes comprises : 1 pour un événement sur une journée. */
export function countCalendarDays(startIso: string, endIso: string): number {
  const toUtcMidnight = (iso: string) => Date.parse(calendarDay.format(new Date(iso)));
  const DAY_MS = 86_400_000;
  return Math.round((toUtcMidnight(endIso) - toUtcMidnight(startIso)) / DAY_MS) + 1;
}

// Champs `datetime-local` du back-office (« 2026-12-05T09:30 »). Conakry est à UTC+0 toute l'année,
// sans heure d'été : l'heure saisie est l'heure UTC, envoyée à l'API avec le suffixe `Z`.
const DATE_TIME_LOCAL = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/;

/** Date de l'API pour un champ `datetime-local` : « 2026-12-05T09:30 », à l'heure de Conakry. */
export function toDateTimeLocal(iso: string): string {
  return new Date(iso).toISOString().slice(0, 16);
}

/** Valeur d'un champ `datetime-local` pour l'API (« 2026-12-05T09:30:00Z »), ou `null` si elle est invalide. */
export function fromDateTimeLocal(value: string): string | null {
  if (!DATE_TIME_LOCAL.test(value)) return null;
  const date = new Date(`${value}Z`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString().replace(".000Z", "Z");
}

/**
 * Valeurs du message `Events.schedule` : « de 09h30 à 13h00 », « 2 jours, dès 08h00 », ou « à 09h30 »
 * sans date de fin (`days` vaut alors 0).
 */
export function scheduleValues(startIso: string, endIso: string | null) {
  return {
    days: endIso ? countCalendarDays(startIso, endIso) : 0,
    start: formatTime(startIso),
    end: endIso ? formatTime(endIso) : "",
  };
}
