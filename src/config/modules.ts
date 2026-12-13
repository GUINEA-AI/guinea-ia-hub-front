export const modules = {
  home: true,
  about: true,
  events: true,
  news: true,
  membership: true,
  contact: true,
  /** Paramètres du site (pied de page, coordonnées) : pas de page propre, toujours actif. */
  site: true,
  projects: false,
  resources: false,
} as const satisfies Record<string, boolean>;

export type ModuleId = keyof typeof modules;

export function isModuleEnabled(id: ModuleId): boolean {
  return modules[id];
}
