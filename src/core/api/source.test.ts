import { describe, expect, it } from "vitest";
import { isMockMode } from "./source";

describe("isMockMode", () => {
  it("suit la variable USE_MOCKS", () => {
    expect(isMockMode()).toBe(process.env.USE_MOCKS === "true");
  });
});
