import { describe, expect, it } from "vitest";
import { toLocale } from "./locale";

describe("toLocale", () => {
  it.each([
    ["fr", "fr"],
    ["en", "fr"],
    ["", "fr"],
    [undefined, "fr"],
    [42, "fr"],
  ])("%s donne %s", (value, expected) => {
    expect(toLocale(value)).toBe(expected);
  });
});
