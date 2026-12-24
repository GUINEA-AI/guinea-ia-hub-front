import { slugCover } from "@/lib/cover";
import { mediaSrcSet } from "@/core/media/variants";
import { cn } from "@/lib/utils";
import { GeneratedCover } from "./generated-cover";
import { ToneBadge } from "./tone-badge";

type CoverProps = {
  /** Image envoyée par l'équipe (adresse absolue) ; absente, une couverture générée la remplace. */
  imageUrl: string | null;
  /** Rend la couverture générée stable pour un même contenu. */
  slug: string;
  label?: string;
  /** Largeur affichée, pour que le navigateur choisisse la bonne taille (`sizes`). */
  sizes: string;
  /** Image visible au chargement (haut de page) : chargée tout de suite. */
  priority?: boolean;
  className?: string;
};

/**
 * Couverture d'un contenu (événement, article) : l'image envoyée, au format 2:1 par défaut, ou une
 * couverture générée. Décorative : le titre du contenu est toujours à côté.
 */
export function Cover({
  imageUrl,
  slug,
  label,
  sizes,
  priority = false,
  className,
}: Readonly<CoverProps>) {
  if (!imageUrl) return <GeneratedCover {...slugCover(slug)} label={label} className={className} />;

  return (
    <div className={cn("bg-secondary relative flex aspect-[2/1] items-end p-3.5", className)}>
      {/* Images du backend déjà redimensionnées en WebP (trois tailles), ou adresse externe sur
          n'importe quel hôte : `srcset` natif plutôt que l'optimisation de next/image. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageUrl}
        srcSet={mediaSrcSet(imageUrl)}
        sizes={sizes}
        alt=""
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        className="absolute inset-0 size-full object-cover"
      />
      {label && (
        <ToneBadge tone="solid" className="relative">
          {label}
        </ToneBadge>
      )}
    </div>
  );
}
