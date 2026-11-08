import { env } from "@/lib/env";

export const siteConfig = {
  name: "Guinea IA",
  description: "La communauté guinéenne de l'intelligence artificielle.",
  url: env.NEXT_PUBLIC_SITE_URL,
  // Constante plutôt que new Date() : Cache Components l'interdit hors d'un scope mis en cache.
  copyrightYear: 2026,
};
