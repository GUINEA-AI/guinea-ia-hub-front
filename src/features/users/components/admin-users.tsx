import { UserPlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { ToneBadge } from "@/components/common/tone-badge";
import { adminRoutes } from "@/config/navigation";
import { ContentListPage } from "@/core/admin/content/content-list";
import { RecordTable } from "@/core/admin/record-table";
import type { Paginated } from "@/core/api/types";
import { formatDate } from "@/lib/dates";
import type { User } from "../schema";

/** Comptes de l'équipe : nom, e-mail, rôle, dernière connexion, activation. */
export function AdminUsers({ users, page }: Readonly<{ users: Paginated<User>; page: number }>) {
  const t = useTranslations("Admin.users");

  return (
    <ContentListPage
      namespace="Admin.users"
      listHref={adminRoutes.users}
      create={{ href: adminRoutes.newUser, icon: UserPlusIcon }}
      filters={null}
      filtered={false}
      total={users.total}
      page={page}
      hrefFor={(target) => `${adminRoutes.users}?page=${target}`}
    >
      <RecordTable
        items={users.items}
        caption={t("list.caption", { page })}
        titleHeader={t("list.name")}
        titleOf={(user) => user.fullName}
        hrefFor={(user) => adminRoutes.user(user.id)}
        columns={[
          { header: t("list.email"), cell: (user) => user.email },
          { header: t("list.role"), cell: (user) => user.role },
          {
            header: t("list.lastLogin"),
            nowrap: true,
            cell: (user) => (user.lastLoginAt ? formatDate(user.lastLoginAt) : t("list.never")),
          },
        ]}
        badge={(user) =>
          user.isActive ? (
            <ToneBadge tone="green">{t("active")}</ToneBadge>
          ) : (
            <ToneBadge tone="neutral">{t("inactive")}</ToneBadge>
          )
        }
      />
    </ContentListPage>
  );
}
