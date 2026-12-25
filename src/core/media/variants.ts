// Tailles générées par le backend pour chaque image envoyée (`SIZES` de media_service.py) :
// …-small.webp (480 px), …-medium.webp (960 px, l'adresse enregistrée), …-large.webp (1600 px).
export const MEDIA_SIZES = { small: 480, medium: 960, large: 1600 } as const;
export type MediaSize = keyof typeof MEDIA_SIZES;

const VARIANT = /^(.+\/media\/.+)-medium\.webp$/;

/** L'adresse d'une autre taille, pour une image envoyée ; l'adresse telle quelle sinon. */
export function mediaVariant(url: string, size: MediaSize): string {
  const base = VARIANT.exec(url)?.[1];
  return base ? `${base}-${size}.webp` : url;
}

/** `srcset` des trois tailles d'une image envoyée ; `undefined` pour une adresse externe. */
export function mediaSrcSet(url: string): string | undefined {
  if (!VARIANT.test(url)) return undefined;
  return (Object.keys(MEDIA_SIZES) as MediaSize[])
    .map((size) => `${mediaVariant(url, size)} ${MEDIA_SIZES[size]}w`)
    .join(", ");
}
