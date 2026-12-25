import { describe, expect, it } from "vitest";
import { mockSiteSettings } from "@/core/site/mock";
import {
  aboutSectionInputSchema,
  imagePreviewUrl,
  keyFigureInputSchema,
  settingsInputSchema,
  teamMemberInputSchema,
  toSettingsFormValues,
  toTeamMemberFormValues,
} from "./schema";

const messages = (result: {
  success: boolean;
  error?: { issues: { message: string; path: PropertyKey[] }[] };
}) =>
  Object.fromEntries(
    (result.error?.issues ?? []).map(({ path, message }) => [path.join("."), message]),
  );

describe("paramètres du site", () => {
  it("convertit le formulaire au format de l'API : cases vides → null", () => {
    const values = toSettingsFormValues({
      ...mockSiteSettings,
      socialLinks: { linkedin: "https://linkedin.com/x" },
    });

    expect(settingsInputSchema.parse(values)).toEqual({
      slogan: "Guinea AI",
      shortPresentation: "",
      contactEmail: "contact@guinea-ia.org",
      contactPhone: null,
      address: "Conakry, Guinée",
      socialLinks: {
        facebook: null,
        linkedin: "https://linkedin.com/x",
        whatsapp: null,
        x: null,
        youtube: null,
      },
    });
  });

  it("refuse un e-mail, un lien ou un slogan invalides", () => {
    const values = toSettingsFormValues(mockSiteSettings);
    const result = settingsInputSchema.safeParse({
      ...values,
      slogan: " ",
      contactEmail: "pas-un-email",
      socialLinks: { ...values.socialLinks, youtube: "youtube.com/guinea" },
    });

    expect(messages(result)).toEqual({
      slogan: "required",
      contactEmail: "emailInvalid",
      "socialLinks.youtube": "urlInvalid",
    });
  });
});

describe("sections À propos", () => {
  it("valide le titre et la longueur du texte", () => {
    expect(
      aboutSectionInputSchema.safeParse({ key: "vision", title: "V", content: "" }).success,
    ).toBe(false);
    expect(
      messages(
        aboutSectionInputSchema.safeParse({
          key: "vision",
          title: "Vision",
          content: "x".repeat(20_001),
        }),
      ),
    ).toEqual({ content: "contentLength" });
  });
});

describe("équipe", () => {
  it("prépare un nouveau membre visible, à la position proposée", () => {
    expect(toTeamMemberFormValues(undefined, 4)).toMatchObject({
      position: 4,
      isVisible: true,
      fullName: "",
    });
  });

  it("convertit les champs facultatifs vides en null et l'ordre en nombre", () => {
    const values = {
      ...toTeamMemberFormValues(),
      fullName: "Awa Camara",
      positionTitle: "Responsable",
      position: "2",
    };

    expect(teamMemberInputSchema.parse(values)).toMatchObject({
      team: null,
      photoUrl: null,
      linkedinUrl: null,
      shortBio: null,
      position: 2,
    });
  });

  it("refuse une photo hors /media/ ou https, et un ordre négatif", () => {
    const values = {
      ...toTeamMemberFormValues(),
      fullName: "Awa Camara",
      positionTitle: "Responsable",
      photoUrl: "javascript:alert(1)",
      position: "-1",
    };

    expect(messages(teamMemberInputSchema.safeParse(values))).toEqual({
      photoUrl: "imageUrl",
      position: "positionInvalid",
    });
  });

  it("donne l'aperçu d'une photo valide seulement", () => {
    expect(imagePreviewUrl("/media/a.webp")).toBe("http://localhost:8000/media/a.webp");
    expect(imagePreviewUrl("a.webp")).toBeUndefined();
  });
});

describe("chiffres clés", () => {
  it("valide libellé et valeur", () => {
    expect(keyFigureInputSchema.parse({ label: "Membres", value: "1 240", position: "0" })).toEqual(
      {
        label: "Membres",
        value: "1 240",
        position: 0,
      },
    );
    expect(
      messages(keyFigureInputSchema.safeParse({ label: "M", value: "x".repeat(21), position: 0 })),
    ).toEqual({
      label: "labelLength",
      value: "valueLength",
    });
  });
});
