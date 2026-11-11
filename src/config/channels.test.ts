import { describe, expect, it } from "vitest";
import { channels, getEnabledChannels } from "./channels";

describe("getEnabledChannels", () => {
  it("renvoie les canaux activés avec leur lien, dans l'ordre", () => {
    expect(getEnabledChannels().map(({ id }) => id)).toEqual([
      "linkedin",
      "huggingface",
      "zindi",
      "facebook",
    ]);
    expect(getEnabledChannels()[0]).toEqual({ id: "linkedin", href: channels.linkedin.href });
  });

  it("masque un canal désactivé", () => {
    const source = { ...channels, linkedin: { enabled: false, href: "https://example.com" } };

    expect(getEnabledChannels(source).map(({ id }) => id)).not.toContain("linkedin");
  });
});
