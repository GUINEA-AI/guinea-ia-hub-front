import { describe, expect, it } from "vitest";
import { siteConfig } from "./site";

describe("siteConfig", () => {
  it("prend l'URL du site dans l'environnement", () => {
    expect(siteConfig.url).toBe(process.env.NEXT_PUBLIC_SITE_URL);
  });
});
