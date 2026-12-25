import { EyeOffIcon, UsersIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyState } from "@/components/common/empty-state";
import { adminRoutes } from "@/config/navigation";
import { Link } from "@/i18n/navigation";
import type { TeamMemberAdmin } from "../schema";

/** L'équipe dans l'ordre d'affichage : nom, fonction, pôle, et un repère si le membre est masqué. */
export function TeamList({ members }: Readonly<{ members: readonly TeamMemberAdmin[] }>) {
  const t = useTranslations("Admin.site.team");

  if (members.length === 0) {
    return (
      <EmptyState
        icon={UsersIcon}
        title={t("empty")}
        description={t("emptyDescription")}
        action={{ href: adminRoutes.newTeamMember, label: t("new") }}
      />
    );
  }
  return (
    <ul className="bg-card divide-y rounded-lg border">
      {members.map((member) => (
        <li key={member.id}>
          <Link
            href={adminRoutes.teamMember(member.id)}
            className="hover:bg-accent/50 flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3"
          >
            <span className="text-muted-foreground w-8 text-sm tabular-nums">
              {member.position}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="font-semibold">{member.fullName}</span>
              <span className="text-muted-foreground text-sm">
                {[member.positionTitle, member.team].filter(Boolean).join(" · ")}
              </span>
            </span>
            {!member.isVisible && (
              <span className="text-muted-foreground inline-flex items-center gap-1.5 text-sm">
                <EyeOffIcon aria-hidden className="size-4" />
                {t("hidden")}
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
