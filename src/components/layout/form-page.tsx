import type { ReactNode } from "react";
import { Container } from "@/components/common/container";
import { PageHeader } from "@/components/common/page-header";

type FormPageProps = {
  title: string;
  description: string;
  /** Encadré à côté du formulaire (avantages, coordonnées) ; au-dessus sur mobile. */
  aside: ReactNode;
  children: ReactNode;
};

/** Page publique d'un formulaire (Rejoindre, Contact) : le formulaire, et un encadré à droite. */
export function FormPage({ title, description, aside, children }: Readonly<FormPageProps>) {
  return (
    <>
      <PageHeader title={title} description={description} breadcrumbs={[{ label: title }]} />
      <Container className="grid items-start gap-10 py-16 lg:grid-cols-[minmax(0,1fr)_340px]">
        {aside}
        <div className="lg:col-start-1 lg:row-start-1">{children}</div>
      </Container>
    </>
  );
}
