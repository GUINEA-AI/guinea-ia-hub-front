import { describe, expect, it } from "vitest";
import { makeEventAdminPayload } from "@/test/factories";
import {
  canDelete,
  eventAdminSchema,
  eventInputSchema,
  pickChanges,
  STATUS_ACTIONS,
  toEventFormValues,
  type EventFormValues,
} from "./schema";

function formValues(overrides: Partial<EventFormValues> = {}): EventFormValues {
  return {
    ...toEventFormValues(),
    title: "Atelier IA générative",
    category: "Atelier",
    startsAt: "2026-12-05T09:30",
    location: "Conakry, Kaloum",
    ...overrides,
  };
}

/** La première erreur de chaque champ, comme le formulaire l'affiche : `{ endsAt: "endsBeforeStart" }`. */
function errorsOf(overrides: Partial<EventFormValues>) {
  const result = eventInputSchema.safeParse(formValues(overrides));
  const errors: Record<string, string> = {};
  for (const { path, message } of result.error?.issues ?? []) errors[path.join(".")] ??= message;
  return errors;
}

const speakers = (count: number) =>
  Array.from({ length: count }, (_, index) => ({ name: `Intervenant ${index}`, role: "" }));

describe("eventAdminSchema", () => {
  it("traduit le statut et garde les dates techniques", () => {
    const event = eventAdminSchema.parse(makeEventAdminPayload({ status: "Dépublié" }));

    expect(event).toMatchObject({
      status: "unpublished",
      createdAt: "2026-11-01T10:00:00Z",
      updatedAt: "2026-11-02T10:00:00Z",
    });
  });

  it("refuse un statut inconnu", () => {
    const payload = { ...makeEventAdminPayload(), status: "Supprimé" };
    expect(eventAdminSchema.safeParse(payload).success).toBe(false);
  });
});

describe("statuts", () => {
  it("propose les transitions du backend", () => {
    expect(STATUS_ACTIONS).toEqual({
      draft: ["publish", "archive"],
      published: ["unpublish", "archive"],
      unpublished: ["publish", "archive"],
      archived: ["restore"],
    });
  });

  it("ne permet de supprimer qu'un événement jamais publié", () => {
    expect(canDelete({ publishedAt: null })).toBe(true);
    expect(canDelete({ publishedAt: "2026-11-02T09:00:00Z" })).toBe(false);
  });
});

describe("eventInputSchema", () => {
  it("convertit le formulaire au format de l'API", () => {
    const input = eventInputSchema.parse(
      formValues({
        title: "  Atelier IA générative  ",
        endsAt: "2026-12-05T13:00",
        format: "hybrid",
        speakers: [{ name: "Mariama Bah", role: "" }],
      }),
    );

    expect(input).toEqual({
      title: "Atelier IA générative",
      summary: null,
      category: "Atelier",
      isFeatured: false,
      organizer: "Guinea AI",
      startsAt: "2026-12-05T09:30:00Z",
      endsAt: "2026-12-05T13:00:00Z",
      format: "Hybride",
      location: "Conakry, Kaloum",
      registrationMode: "Aucune",
      registrationUrl: null,
      capacity: null,
      speakers: [{ name: "Mariama Bah", role: null }],
      description: null,
      coverImageUrl: null,
      metaTitle: null,
      metaDescription: null,
    });
  });

  it("n'envoie le lien et la capacité que dans le mode qui s'en sert", () => {
    const values = { registrationUrl: "https://forms.example.org/atelier", capacity: "40" };
    const send = (registrationMode: EventFormValues["registrationMode"]) => {
      const { registrationUrl, capacity } = eventInputSchema.parse(
        formValues({ ...values, registrationMode }),
      );
      return { registrationUrl, capacity };
    };

    expect(send("external")).toEqual({ registrationUrl: values.registrationUrl, capacity: null });
    expect(send("internal")).toEqual({ registrationUrl: null, capacity: 40 });
    expect(send("none")).toEqual({ registrationUrl: null, capacity: null });
  });

  it("fait l'aller-retour depuis un événement existant", () => {
    const event = eventAdminSchema.parse(
      makeEventAdminPayload({
        registrationMode: "Formulaire interne",
        capacity: 40,
        speakers: [{ name: "Mariama Bah", role: null }],
        coverImageUrl: "https://cdn.example.org/a.webp",
      }),
    );

    const input = eventInputSchema.parse(toEventFormValues(event));

    expect(input).toMatchObject({
      title: event.title,
      startsAt: "2026-12-05T09:30:00Z",
      endsAt: "2026-12-05T13:00:00Z",
      format: "Présentiel",
      registrationMode: "Formulaire interne",
      capacity: 40,
      speakers: [{ name: "Mariama Bah", role: null }],
      coverImageUrl: "https://cdn.example.org/a.webp",
    });
  });

  it("part d'un formulaire vide, organisé par Guinea AI", () => {
    expect(toEventFormValues()).toMatchObject({
      title: "",
      category: "",
      organizer: "Guinea AI",
      format: "onsite",
      registrationMode: "none",
      speakers: [],
    });
    expect(errorsOf({ title: "", category: "", startsAt: "" })).toEqual({
      title: "titleLength",
      category: "required",
      startsAt: "required",
    });
  });

  it.each([
    ["title", "abc", "a".repeat(160), "ab", "a".repeat(161), "titleLength"],
    ["summary", "", "a".repeat(300), undefined, "a".repeat(301), "summaryLength"],
    ["organizer", "AB", "a".repeat(160), "A", "a".repeat(161), "organizerLength"],
    ["location", "", "a".repeat(200), undefined, "a".repeat(201), "locationLength"],
    ["metaTitle", "", "a".repeat(70), undefined, "a".repeat(71), "metaTitleLength"],
    ["metaDescription", "", "a".repeat(170), undefined, "a".repeat(171), "metaDescriptionLength"],
  ] as const)("borne %s", (field, shortest, longest, tooShort, tooLong, message) => {
    const location = field === "location" ? { format: "online" as const } : {};
    expect(errorsOf({ ...location, [field]: shortest })).toEqual({});
    expect(errorsOf({ ...location, [field]: longest })).toEqual({});
    if (tooShort !== undefined)
      expect(errorsOf({ [field]: tooShort })).toEqual({ [field]: message });
    expect(errorsOf({ ...location, [field]: tooLong })).toEqual({ [field]: message });
  });

  it("veut un titre avec au moins une lettre ou un chiffre", () => {
    expect(errorsOf({ title: "!!! ???" })).toEqual({ title: "titleText" });
    expect(errorsOf({ title: "IA 2" })).toEqual({});
  });

  it("borne les intervenants", () => {
    expect(errorsOf({ speakers: speakers(30) })).toEqual({});
    expect(errorsOf({ speakers: speakers(31) })).toEqual({ speakers: "speakersCount" });
    expect(errorsOf({ speakers: [{ name: "A", role: "a".repeat(161) }] })).toEqual({
      "speakers.0.name": "speakerName",
      "speakers.0.role": "speakerRole",
    });
  });

  it.each([
    ["1", {}],
    ["100000", {}],
    ["", {}],
    ["0", { capacity: "capacityRange" }],
    ["100001", { capacity: "capacityRange" }],
    ["1.5", { capacity: "capacityRange" }],
    ["quarante", { capacity: "capacityRange" }],
  ])("borne la capacité « %s »", (capacity, errors) => {
    expect(errorsOf({ registrationMode: "internal", capacity })).toEqual(errors);
  });

  it("vérifie les dates", () => {
    expect(errorsOf({ startsAt: "05/12/2026" })).toEqual({ startsAt: "dateInvalid" });
    expect(errorsOf({ endsAt: "demain" })).toEqual({ endsAt: "dateInvalid" });
    expect(errorsOf({ endsAt: "2026-12-05T09:00" })).toEqual({ endsAt: "endsBeforeStart" });
    expect(errorsOf({ endsAt: "2026-12-05T09:30" })).toEqual({});
    expect(errorsOf({ endsAt: "2027-01-05T09:30" })).toEqual({});
    expect(errorsOf({ endsAt: "2027-01-05T09:31" })).toEqual({ endsAt: "tooLong" });
  });

  it("demande le lieu en présentiel et en hybride", () => {
    expect(errorsOf({ format: "onsite", location: " " })).toEqual({ location: "locationRequired" });
    expect(errorsOf({ format: "hybrid", location: "" })).toEqual({ location: "locationRequired" });
    expect(errorsOf({ format: "online", location: "" })).toEqual({});
  });

  it("demande un lien http(s) en mode « Lien externe »", () => {
    const external = (registrationUrl: string) =>
      errorsOf({ registrationMode: "external", registrationUrl });

    expect(external("")).toEqual({ registrationUrl: "registrationUrlRequired" });
    expect(external("forms.example.org")).toEqual({ registrationUrl: "urlInvalid" });
    expect(external("ftp://example.org")).toEqual({ registrationUrl: "urlInvalid" });
    expect(external("https://forms.example.org")).toEqual({});
  });

  it.each([
    ["", true],
    ["https://cdn.example.org/a.webp", true],
    ["/media/2026/a.webp", true],
    ["javascript:alert(1)", false],
    ["data:image/png;base64,AAAA", false],
    ["/uploads/a.webp", false],
    [`https://cdn.example.org/${"a".repeat(480)}`, false],
  ])("contrôle l'image de couverture « %s »", (coverImageUrl, valid) => {
    expect(errorsOf({ coverImageUrl })).toEqual(valid ? {} : { coverImageUrl: "coverImageUrl" });
  });

  it("refuse un code inconnu", () => {
    const values = { ...formValues(), format: "distanciel" } as unknown as EventFormValues;
    expect(eventInputSchema.safeParse(values).success).toBe(false);
  });
});

describe("pickChanges", () => {
  const input = eventInputSchema.parse(
    formValues({ registrationMode: "internal", capacity: "40", summary: "Résumé" }),
  );

  it("ne garde que les champs modifiés", () => {
    expect(pickChanges(input, ["summary", "inconnu"])).toEqual({ summary: "Résumé" });
    expect(pickChanges(input, [])).toEqual({});
  });

  it("envoie le lien et la capacité avec le mode d'inscription", () => {
    expect(pickChanges(input, ["registrationMode"])).toEqual({
      registrationMode: "Formulaire interne",
      registrationUrl: null,
      capacity: 40,
    });
  });
});
