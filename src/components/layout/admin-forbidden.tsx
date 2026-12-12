import { ShieldXIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyState } from "@/components/common/empty-state";
import { adminRoutes } from "@/config/navigation";

/** Page du back-office ouverte sans la permission voulue (`requirePermission` a renvoyé `null`). */
export function AdminForbidden() {
  const t = useTranslations("Admin.forbidden");

  return (
    <EmptyState
      icon={ShieldXIcon}
      titleAs="h1"
      title={t("title")}
      description={t("description")}
      action={{ href: adminRoutes.dashboard, label: t("back") }}
    />
  );
}
