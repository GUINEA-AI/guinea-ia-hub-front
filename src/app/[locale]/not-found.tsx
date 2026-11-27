import { SearchXIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Container } from "@/components/common/container";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { PublicShell } from "@/components/layout/public-shell";

// Rendue hors du layout (public) : elle reprend donc elle-même le header et le footer.
export default function NotFound() {
  const t = useTranslations();

  return (
    <PublicShell>
      <PageHeader
        title={t("Errors.notFoundTitle")}
        breadcrumbs={[{ label: t("Errors.notFoundTitle") }]}
      />
      <Container className="py-16">
        <EmptyState
          icon={SearchXIcon}
          title={t("Errors.notFoundDescription")}
          action={{ href: "/", label: t("Common.backHome") }}
        />
      </Container>
    </PublicShell>
  );
}
