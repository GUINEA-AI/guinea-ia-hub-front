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

// Hors de Next, il n'y a pas de requête à attendre : le contenu se rend tout de suite.
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: vi.fn(async () => {}),
}));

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

// ProseMirror (éditeur riche) mesure la sélection pour la faire défiler : jsdom n'a pas de mise en
// page, ces mesures renvoient des rectangles vides.
const emptyRect = () => new DOMRect(0, 0, 0, 0);
const emptyRects = () => Object.assign([], { item: () => null }) as unknown as DOMRectList;
for (const prototype of [Range.prototype, Element.prototype]) {
  prototype.getClientRects ??= emptyRects;
  prototype.getBoundingClientRect ??= emptyRect;
}
document.elementFromPoint ??= () => null;

afterEach(() => {
  cleanup();
  resetPathname();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  localStorage.clear();
  document.documentElement.className = "";
});
