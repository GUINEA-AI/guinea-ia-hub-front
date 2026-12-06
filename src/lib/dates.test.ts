import { describe, expect, it } from "vitest";
import {
  countCalendarDays,
  formatDate,
  formatDateParts,
  formatDateRange,
  formatTime,
  fromDateTimeLocal,
  scheduleValues,
  TIME_ZONE,
  toDateTimeLocal,
} from "./dates";

describe("dates", () => {
  it("formate une date longue en français", () => {
    expect(formatDate("2026-12-05T09:30:00Z")).toBe("5 décembre 2026");
  });

  it("formate une période sans répéter le mois ni l'année en commun", () => {
    expect(formatDateRange("2026-12-05T09:30:00Z", "2026-12-05T13:00:00Z")).toBe("5 décembre 2026");
    expect(formatDateRange("2027-01-23T08:00:00Z", "2027-01-24T18:00:00Z")).toBe(
      "23–24 janvier 2027",
    );
    // Intl entoure le tiret d'espaces fines (U+2009).
    expect(formatDateRange("2026-11-30T08:00:00Z", "2026-12-02T18:00:00Z")).toBe(
      "30 novembre – 2 décembre 2026",
    );
    expect(formatDateRange("2026-12-31T08:00:00Z", "2027-01-02T18:00:00Z")).toBe(
      "31 décembre 2026 – 2 janvier 2027",
    );
  });

  it("formate l'heure à la française, à l'heure de Conakry", () => {
    expect(formatTime("2026-12-05T09:30:00Z")).toBe("09h30");
    expect(formatTime("2026-12-05T09:30:00+01:00")).toBe("08h30");
  });

  it("découpe la date pour le bloc date", () => {
    expect(formatDateParts("2027-01-23T08:00:00Z")).toEqual({
      day: "23",
      month: "janv.",
      year: "27",
    });
  });

  it("compte les jours calendaires couverts", () => {
    expect(countCalendarDays("2026-12-05T09:30:00Z", "2026-12-05T13:00:00Z")).toBe(1);
    expect(countCalendarDays("2027-01-23T08:00:00Z", "2027-01-24T18:00:00Z")).toBe(2);
    expect(countCalendarDays("2026-12-31T23:00:00Z", "2027-01-01T01:00:00Z")).toBe(2);
  });

  it("prépare les valeurs de l'horaire", () => {
    expect(scheduleValues("2027-01-23T08:00:00Z", "2027-01-24T18:00:00Z")).toEqual({
      days: 2,
      start: "08h00",
      end: "18h00",
    });
  });

  it("sans date de fin, donne une journée et l'heure de début seule", () => {
    expect(formatDateRange("2026-12-05T09:30:00Z", null)).toBe("5 décembre 2026");
    expect(scheduleValues("2026-12-05T09:30:00Z", null)).toEqual({
      days: 0,
      start: "09h30",
      end: "",
    });
  });
});

describe("champs datetime-local", () => {
  it("repose sur un fuseau de Conakry à UTC+0, en hiver comme en été", () => {
    const offset = new Intl.DateTimeFormat("en", { timeZone: TIME_ZONE, timeZoneName: "short" });
    const zoneOf = (iso: string) =>
      offset.formatToParts(new Date(iso)).find((part) => part.type === "timeZoneName")?.value;

    expect(zoneOf("2026-01-15T12:00:00Z")).toBe("GMT");
    expect(zoneOf("2026-07-15T12:00:00Z")).toBe("GMT");
  });

  it("affiche une date de l'API à l'heure de Conakry", () => {
    expect(toDateTimeLocal("2026-12-05T09:30:00Z")).toBe("2026-12-05T09:30");
    expect(toDateTimeLocal("2026-12-05T09:30:00+01:00")).toBe("2026-12-05T08:30");
  });

  it("envoie la saisie en UTC", () => {
    expect(fromDateTimeLocal("2026-12-05T09:30")).toBe("2026-12-05T09:30:00Z");
    expect(fromDateTimeLocal("2026-12-05T09:30:15")).toBe("2026-12-05T09:30:15Z");
  });

  it("fait l'aller-retour sans décalage", () => {
    expect(fromDateTimeLocal(toDateTimeLocal("2027-01-23T08:00:00Z"))).toBe("2027-01-23T08:00:00Z");
  });

  it.each(["", "2026-12-05", "05/12/2026 09:30", "2026-13-05T09:30", "2026-12-05T09:30Z"])(
    "refuse « %s »",
    (value) => {
      expect(fromDateTimeLocal(value)).toBeNull();
    },
  );
});
