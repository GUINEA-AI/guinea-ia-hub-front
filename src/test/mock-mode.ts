import { vi } from "vitest";

/**
 * Remplace `@/core/api/source` dans un test :
 * `vi.mock("@/core/api/source", () => import("@/test/mock-mode"))`, puis `mockMode.enabled = false`
 * pour passer en mode API. `isMockMode` garde le module demandé, pour le vérifier.
 */
export const mockMode = { enabled: true };

export const isMockMode = vi.fn<(module: string) => boolean>(() => mockMode.enabled);
