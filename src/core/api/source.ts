import type { ModuleId } from "@/config/modules";
import { ALL_MODULES, env } from "@/lib/env";

/**
 * Seul point de bascule entre les données simulées et l'API, module par module (variable
 * MOCK_MODULES). Un module passe à l'API dès que le backend l'a livré.
 */
export function isMockMode(module: ModuleId): boolean {
  return env.MOCK_MODULES.includes(ALL_MODULES) || env.MOCK_MODULES.includes(module);
}
