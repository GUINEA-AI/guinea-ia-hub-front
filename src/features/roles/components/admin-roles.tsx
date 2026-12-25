import { PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/common/button-link";
import { ToneBadge } from "@/components/common/tone-badge";
import { adminRoutes } from "@/config/navigation";
import { AdminPageHeader } from "@/core/admin/admin-page";
import { RecordTable } from "@/core/admin/record-table";
import type { Role } from "../schema";

/** Les rôles : prévus par le cahier des charges, ou créés par l'équipe. */
export function AdminRoles({ roles }: Readonly<{ roles: readonly Role[] }>) {
  const t = useTranslations("Admin.roles");

  return (
    <>
      <AdminPageHeader
        title={t("title")}
        description={t("pageDescription")}
        action={
          <ButtonLink href={adminRoutes.newRole}>
            <PlusIcon aria-hidden className="size-4" />
            {t("new")}
          </ButtonLink>
        }
      />
      <RecordTable
        items={roles.map((role) => ({ ...role, id: String(role.id), roleId: role.id }))}
        caption={t("caption")}
        titleHeader={t("name")}
        titleOf={(role) => role.name}
        hrefFor={(role) => adminRoutes.role(role.roleId)}
        columns={[
          { header: t("permissionsCount"), cell: (role) => role.permissions.length },
          { header: t("users"), cell: (role) => t("usersCount", { count: role.usersCount }) },
        ]}
        badge={(role) =>
          role.isSystem ? (
            <ToneBadge tone="blue">{t("system")}</ToneBadge>
          ) : (
            <ToneBadge tone="neutral">{t("custom")}</ToneBadge>
          )
        }
      />
    </>
  );
}
