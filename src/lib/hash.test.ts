import { describe, expect, it } from "vitest";
import { hashString } from "./hash";

describe("hashString", () => {
  it("est stable et positif", () => {
    expect(hashString("hackathon-agri")).toBe(hashString("hackathon-agri"));
    expect(hashString("hackathon-agri")).toBeGreaterThanOrEqual(0);
  });

  it("distingue deux chaînes proches", () => {
    expect(hashString("actualite-1")).not.toBe(hashString("actualite-2"));
  });

  it("accepte la chaîne vide et les caractères accentués", () => {
    expect(hashString("")).toBe(0x811c9dc5);
    expect(hashString("événement")).not.toBe(hashString("evenement"));
  });
});
