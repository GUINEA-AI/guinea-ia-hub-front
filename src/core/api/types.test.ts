import { describe, expect, it } from "vitest";
import { contentStatusSchema, labelEnum, statusSchema } from "./types";

describe("labelEnum", () => {
  const formats = labelEnum({ Présentiel: "onsite", "En ligne": "online" });

  it("traduit le libellé de l'API en code, et le code en libellé", () => {
    expect(formats.parse("En ligne")).toBe("online");
    expect(formats.labelOf("online")).toBe("En ligne");
    expect(formats.codes).toEqual(["onsite", "online"]);
  });

  it("refuse un code à la place d'un libellé", () => {
    expect(formats.safeParse("online").success).toBe(false);
  });
});

describe("statuts de publication", () => {
  it("connaît les quatre statuts du backend", () => {
    expect(contentStatusSchema.parse("Dépublié")).toBe("unpublished");
    expect(contentStatusSchema.labelOf("draft")).toBe("Brouillon");
    expect(statusSchema.options).toEqual(["draft", "published", "unpublished", "archived"]);
  });
});
