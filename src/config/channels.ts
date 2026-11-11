export const CHANNEL_IDS = [
  "linkedin",
  "huggingface",
  "zindi",
  "facebook",
  "whatsapp",
  "youtube",
] as const;
export type ChannelId = (typeof CHANNEL_IDS)[number];

type Channel = { enabled: boolean; href: string };

// Canaux de la communauté : false les masque, true les affiche avec leur lien.
// WhatsApp et YouTube n'ont pas encore de page Guinea AI.
export const channels: Record<ChannelId, Channel> = {
  linkedin: { enabled: true, href: "https://linkedin.com/company/guinea-ai" },
  huggingface: { enabled: true, href: "https://huggingface.co/GUINEA-AI" },
  zindi: { enabled: true, href: "https://zindi.world/users/GUINEA-AI" },
  facebook: { enabled: true, href: "https://www.facebook.com/guineai.224/" },
  whatsapp: { enabled: false, href: "https://www.whatsapp.com/" },
  youtube: { enabled: false, href: "https://www.youtube.com/" },
};

/** Canaux activés, dans l'ordre de CHANNEL_IDS. */
export function getEnabledChannels(source: Record<ChannelId, Channel> = channels) {
  return CHANNEL_IDS.filter((id) => source[id].enabled).map((id) => ({
    id,
    href: source[id].href,
  }));
}
