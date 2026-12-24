import type { ReactNode } from "react";
import { AsyncSection } from "@/components/common/async-section";
import { Container } from "@/components/common/container";
import { PageHeader } from "@/components/common/page-header";

type ListPageProps = {
  title: string;
  description: string;
  /** Squelette affiché pendant le chargement de la liste. */
  fallback: ReactNode;
  children: ReactNode;
};

/**
 * Page publique d'une liste (agenda, actualités). L'en-tête fait partie du shell statique ; la liste
 * dépend de l'URL et arrive dans le Suspense, isolée en cas d'erreur.
 */
export function ListPage({ title, description, fallback, children }: Readonly<ListPageProps>) {
  return (
    <>
      <PageHeader title={title} description={description} breadcrumbs={[{ label: title }]} />
      <Container className="py-16">
        <AsyncSection fallback={fallback}>{children}</AsyncSection>
      </Container>
    </>
  );
}
