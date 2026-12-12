import { describe, expect, it } from "vitest";
import { channels, getEnabledChannels } from "./channels";

const ids = (list: { id: string }[]) => list.map(({ id }) => id);

describe("getEnabledChannels", () => {
  it("renvoie les canaux activés avec leur lien, dans l'ordre", () => {
    expect(ids(getEnabledChannels())).toEqual(["linkedin", "huggingface", "zindi", "facebook"]);
    expect(getEnabledChannels()[0]).toEqual({ id: "linkedin", href: channels.linkedin.href });
  });

  it("masque un canal désactivé", () => {
    const source = { ...channels, linkedin: { enabled: false, href: "https://example.com" } };

    expect(ids(getEnabledChannels({}, source))).not.toContain("linkedin");
  });

  it("préfère le lien du back-office, et affiche un canal désactivé ici s'il y est renseigné", () => {
    const links = {
      linkedin: "https://linkedin.com/company/autre",
      youtube: "https://youtube.com/@g",
    };
    const enabled = getEnabledChannels(links);

    expect(enabled[0]).toEqual({ id: "linkedin", href: "https://linkedin.com/company/autre" });
    expect(ids(enabled)).toContain("youtube");
  });

  it("garde le lien de ce fichier quand le back-office renvoie null", () => {
    expect(getEnabledChannels({ facebook: null }).find(({ id }) => id === "facebook")?.href).toBe(
      channels.facebook.href,
    );
  });
});
