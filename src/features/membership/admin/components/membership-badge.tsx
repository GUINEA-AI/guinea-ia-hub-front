import { useTranslations } from "next-intl";
import { ToneBadge, type Tone } from "@/components/common/tone-badge";
import type { MembershipStatus } from "../../schema";

const TONES: Record<MembershipStatus, Tone> = {
  new: "blue",
  accepted: "green",
  rejected: "neutral",
};

/** Traitement d'une demande, écrit en toutes lettres. */
export function MembershipBadge({ status }: Readonly<{ status: MembershipStatus }>) {
  const t = useTranslations("Admin.membership.statuses");
  return <ToneBadge tone={TONES[status]}>{t(status)}</ToneBadge>;
}
