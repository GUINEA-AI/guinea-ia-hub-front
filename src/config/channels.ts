export const CHANNEL_IDS = ["whatsapp", "linkedin", "facebook", "youtube"] as const;
export type ChannelId = (typeof CHANNEL_IDS)[number];

type Channel = { enabled: boolean; href: string };

// Canaux de la communauté : false les masque, true les affiche avec leur lien.
// Liens provisoires vers l'accueil de chaque plateforme, pour la présentation :
// à remplacer par les pages de Guinea IA.
export const channels: Record<ChannelId, Channel> = {
  whatsapp: { enabled: true, href: "https://www.whatsapp.com/" },
  linkedin: { enabled: true, href: "https://www.linkedin.com/" },
  facebook: { enabled: true, href: "https://www.facebook.com/" },
  youtube: { enabled: true, href: "https://www.youtube.com/" },
};

/** Canaux activés, dans l'ordre de CHANNEL_IDS. */
export function getEnabledChannels(source: Record<ChannelId, Channel> = channels) {
  return CHANNEL_IDS.filter((id) => source[id].enabled).map((id) => ({
    id,
    href: source[id].href,
  }));
}
