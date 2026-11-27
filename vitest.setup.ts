import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { resetPathname } from "./src/test/pathname";

vi.mock("next/navigation", async (importOriginal) => {
  const { currentPathname } = await import("./src/test/pathname");
  return {
    ...(await importOriginal<typeof import("next/navigation")>()),
    usePathname: currentPathname,
  };
});

// "use cache" n'a pas d'effet hors de Next : on neutralise seulement ses réglages.
vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));

Object.defineProperty(globalThis, "matchMedia", {
  writable: true,
  value: vi.fn((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

afterEach(() => {
  cleanup();
  resetPathname();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  localStorage.clear();
  document.documentElement.className = "";
});
