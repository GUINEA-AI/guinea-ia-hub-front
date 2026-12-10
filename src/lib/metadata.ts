import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

type PageMetadataOptions = {
  /** Absent pour l'accueil, qui garde le titre par défaut du layout. */
  title?: string;
  /** Absente quand le contenu n'a pas de résumé : les moteurs prennent alors le texte de la page. */
  description?: string;
  href: string;
};

/** Titre, description, URL canonique en /fr/… et Open Graph de base. Le SEO complet arrive en S8. */
export function pageMetadata({ title, description, href }: PageMetadataOptions): Metadata {
  const url = getPathname({ href, locale: routing.defaultLocale });
  return {
    // Une clé `title: undefined` effacerait le titre par défaut du layout.
    ...(title && { title }),
    description,
    alternates: { canonical: url },
    openGraph: {
      title: title ?? siteConfig.name,
      description,
      url,
      siteName: siteConfig.name,
      locale: "fr_FR",
      type: "website",
    },
  };
}
