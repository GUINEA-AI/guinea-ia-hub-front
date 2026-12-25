import { hashString } from "@/lib/hash";

const COVER_VARIANTS = 7;

/** Teinte et motif de la couverture générée, stables pour un même slug (événement, article). */
export function slugCover(slug: string): { hue: number; seed: number } {
  const hash = hashString(slug);
  return { hue: hash % 360, seed: (hash % COVER_VARIANTS) + 1 };
}
