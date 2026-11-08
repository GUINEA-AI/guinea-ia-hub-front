// Villes où la communauté a une activité régulière, affichées sur la carte du hero.
// Coordonnées en degrés décimaux. À tenir à jour à l'ouverture de chaque antenne.
export type Presence = { id: string; name: string; lon: number; lat: number };

export const presences: readonly Presence[] = [
  { id: "conakry", name: "Conakry", lon: -13.7122, lat: 9.5092 },
];
