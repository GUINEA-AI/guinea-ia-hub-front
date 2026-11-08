import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
  it("garde la dernière classe Tailwind en conflit", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
  });

  it("ignore les valeurs falsy et aplatit les tableaux", () => {
    expect(cn("btn", false, undefined, ["outline", "lg"])).toBe("btn outline lg");
  });
});
