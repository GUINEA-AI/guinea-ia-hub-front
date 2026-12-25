import { describe, expect, it } from "vitest";
import { checkImage } from "./schema";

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
