import { useTranslations } from "next-intl";
import { ToneBadge, type Tone } from "@/components/common/tone-badge";
import type { MessageStatus } from "../../schema";

const TONES: Record<MessageStatus, Tone> = {
  new: "blue",
  inProgress: "gold",
  done: "green",
  archived: "neutral",
};

/** Traitement d'un message, écrit en toutes lettres. */
export function MessageBadge({ status }: Readonly<{ status: MessageStatus }>) {
  const t = useTranslations("Admin.messages.statuses");
  return <ToneBadge tone={TONES[status]}>{t(status)}</ToneBadge>;
}
