import { SearchXIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyState } from "@/components/common/empty-state";
import { adminRoutes } from "@/config/navigation";

// Identifiant inconnu : la 404 reste dans le back-office, avec un retour à la liste.
export default function MembershipNotFound() {
  const t = useTranslations("Admin.membership.detail");

  return (
    <EmptyState
      icon={SearchXIcon}
      titleAs="h1"
      title={t("notFoundTitle")}
      description={t("notFoundDescription")}
      action={{ href: adminRoutes.memberships, label: t("back") }}
    />
  );
}
