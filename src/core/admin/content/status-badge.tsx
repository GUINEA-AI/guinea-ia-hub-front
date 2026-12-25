import { useTranslations } from "next-intl";
import { ToneBadge, type Tone } from "@/components/common/tone-badge";
import type { Status } from "@/core/api/types";

const TONES: Record<Status, Tone> = {
  draft: "blue",
  published: "green",
  unpublished: "gold",
  archived: "neutral",
};

/** Statut de publication, écrit en toutes lettres : la couleur ne fait que l'appuyer. */
export function StatusBadge({ status }: Readonly<{ status: Status }>) {
  const t = useTranslations("Admin.status");
  return <ToneBadge tone={TONES[status]}>{t(status)}</ToneBadge>;
}
