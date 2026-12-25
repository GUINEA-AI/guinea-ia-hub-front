import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { mediaVariant } from "@/core/media/variants";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

type PageMetadataOptions = {
  /** Absent pour l'accueil, qui garde le titre par défaut du layout. */
  title?: string;
  /** Absente quand le contenu n'a pas de résumé : les moteurs prennent alors le texte de la page. */
  description?: string;
  href: string;
  /** Image du partage sur les réseaux (couverture du contenu), en adresse absolue. */
  image?: string | null;
};

/** Titre, description, URL canonique en /fr/… et Open Graph de base. Le SEO complet arrive en S8. */
export function pageMetadata({ title, description, href, image }: PageMetadataOptions): Metadata {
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
      // La grande taille (1600 px) pour une image envoyée : les réseaux affichent des aperçus larges.
      ...(image && { images: [mediaVariant(image, "large")] }),
    },
  };
}
