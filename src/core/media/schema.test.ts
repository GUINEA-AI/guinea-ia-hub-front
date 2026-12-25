import { describe, expect, it } from "vitest";
import { checkImage, imagePreviewUrl, isImageUrl, optionalImageUrlSchema } from "./schema";

const file = (type: string, size = 1024) => new File([new Uint8Array(size)], "image", { type });

describe("checkImage", () => {
  it("accepte une image JPEG, PNG ou WebP de 8 Mo au plus", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp"]) {
      expect(checkImage(file(type))).toBeNull();
    }
    expect(checkImage(file("image/png", 8 * 1024 * 1024))).toBeNull();
  });

  it("refuse un fichier absent ou vide", () => {
    expect(checkImage(null)).toBe("missing");
    expect(checkImage("image.png")).toBe("missing");
    expect(checkImage(file("image/png", 0))).toBe("missing");
  });

  it("refuse un autre type et une image trop lourde", () => {
    expect(checkImage(file("image/gif"))).toBe("type");
    expect(checkImage(file("application/pdf"))).toBe("type");
    expect(checkImage(file("image/jpeg", 8 * 1024 * 1024 + 1))).toBe("size");
  });
});

describe("adresse d'image saisie", () => {
  it("donne l'aperçu d'une adresse valide seulement", () => {
    expect(imagePreviewUrl(" /media/a.webp ")).toBe("http://localhost:8000/media/a.webp");
    expect(imagePreviewUrl("a.webp")).toBeUndefined();
    expect(isImageUrl(`https://cdn.example.org/${"a".repeat(500)}.jpg`)).toBe(false);
  });

  it("convertit le champ pour l'API", () => {
    expect(optionalImageUrlSchema.parse("  ")).toBeNull();
    expect(optionalImageUrlSchema.parse("/media/a.webp")).toBe("/media/a.webp");
    expect(optionalImageUrlSchema.safeParse("javascript:alert(1)").error?.issues[0]?.message).toBe(
      "imageUrl",
    );
  });
});
