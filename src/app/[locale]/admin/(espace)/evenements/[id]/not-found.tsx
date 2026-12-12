import { SearchXIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyState } from "@/components/common/empty-state";
import { adminRoutes } from "@/config/navigation";

// Identifiant inconnu : la 404 reste dans le back-office, avec un retour à la liste.
export default function EventNotFound() {
  const t = useTranslations("Admin.events");

  return (
    <EmptyState
      icon={SearchXIcon}
      titleAs="h1"
      title={t("editor.notFoundTitle")}
      description={t("editor.notFoundDescription")}
      action={{ href: adminRoutes.events, label: t("editor.back") }}
    />
  );
}
