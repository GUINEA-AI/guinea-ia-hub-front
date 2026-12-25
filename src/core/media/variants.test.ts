import { describe, expect, it } from "vitest";
import { mediaSrcSet, mediaVariant } from "./variants";

const UPLOADED = "http://localhost:8000/media/2026/12/a1b2-medium.webp";

describe("tailles des images envoyées", () => {
  it("donne l'adresse d'une autre taille", () => {
    expect(mediaVariant(UPLOADED, "small")).toBe(
      "http://localhost:8000/media/2026/12/a1b2-small.webp",
    );
    expect(mediaVariant(UPLOADED, "large")).toBe(
      "http://localhost:8000/media/2026/12/a1b2-large.webp",
    );
  });

  it("laisse une adresse externe telle quelle", () => {
    const external = "https://cdn.example.org/photo-medium.webp";
    expect(mediaVariant(external, "small")).toBe(external);
    expect(mediaSrcSet(external)).toBeUndefined();
  });

  it("décrit les trois tailles dans le srcset", () => {
    expect(mediaSrcSet(UPLOADED)).toBe(
      [
        "http://localhost:8000/media/2026/12/a1b2-small.webp 480w",
        "http://localhost:8000/media/2026/12/a1b2-medium.webp 960w",
        "http://localhost:8000/media/2026/12/a1b2-large.webp 1600w",
      ].join(", "),
    );
  });
});
