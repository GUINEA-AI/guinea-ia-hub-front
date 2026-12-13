export const CHANNEL_IDS = [
  "linkedin",
  "huggingface",
  "zindi",
  "facebook",
  "whatsapp",
  "youtube",
  "x",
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
  x: { enabled: false, href: "https://x.com/" },
};

/** Liens saisis dans le back-office (paramètres du site), prioritaires sur ceux de ce fichier. */
export type ChannelLinks = Partial<Record<ChannelId, string | null>>;

/**
 * Canaux à afficher, dans l'ordre de CHANNEL_IDS : le lien du back-office s'il est renseigné, sinon
 * celui de ce fichier s'il est activé. Hugging Face et Zindi ne sont pas dans le back-office : ils
 * restent ici.
 */
export function getEnabledChannels(
  links: ChannelLinks = {},
  source: Record<ChannelId, Channel> = channels,
) {
  return CHANNEL_IDS.flatMap((id) => {
    const href = links[id] ?? (source[id].enabled ? source[id].href : null);
    return href ? [{ id, href }] : [];
  });
}
