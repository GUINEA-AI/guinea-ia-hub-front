import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // En bas à gauche, l'indicateur de dev cache le bouton qui réduit la barre latérale de l'admin.
  devIndicators: { position: "bottom-right" },
  experimental: {
    // Envoi d'images du back-office : 8 Mo au plus côté backend (MEDIA_MAX_UPLOAD_MB), plus
    // l'enveloppe multipart. La limite par défaut d'une Server Action est de 1 Mo.
    serverActions: { bodySizeLimit: "9mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
