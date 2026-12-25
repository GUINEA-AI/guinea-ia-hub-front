import { useTranslations } from "next-intl";
import { Container } from "@/components/common/container";
import { Cover } from "@/components/common/cover";
import { RichText } from "@/components/common/rich-text";
import { PageHeader } from "@/components/common/page-header";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import type { Event, Speaker } from "../schema";
import { EventInfoPanel } from "./event-info-panel";
import { EventJsonLd } from "./event-json-ld";
import { RegistrationForm } from "./registration-form";

// Contenu à gauche, informations pratiques à droite sur 340 px, une seule colonne sous lg.
const LAYOUT = "grid items-start gap-x-12 gap-y-10 py-16 lg:grid-cols-[minmax(0,1fr)_340px]";

// Titres et texte comme les blocs d'À propos (vision, objectifs).
function DetailBlock({ title, children }: Readonly<{ title: string; children: React.ReactNode }>) {
  return (
    <section>
      <h2 className="mb-2.5 text-xl font-bold">{title}</h2>
      <div className="text-muted-foreground max-w-[700px] text-[16.5px] leading-[1.7]">
        {children}
      </div>
    </section>
  );
}

/** « Awa Camara, Guinea IA », ou le nom seul sans fonction. */
export function speakerLabel({ name, role }: Speaker): string {
  return role ? `${name}, ${role}` : name;
}

/** Fiche d'un événement. */
export function EventDetailsView({ event }: Readonly<{ event: Event }>) {
  const t = useTranslations("Events");

  return (
    <>
      <PageHeader
        eyebrow={event.category}
        title={event.title}
        breadcrumbs={[{ label: t("title"), href: "/evenements" }, { label: event.title }]}
      />
      <Container className={LAYOUT}>
        {/* Avant le contenu dans le DOM : sur mobile, la date, le lieu et l'inscription
            sont visibles sans défiler, et l'ordre de tabulation suit l'ordre affiché. */}
        <EventInfoPanel
          event={event}
          className="lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1"
        />
        <div className="flex min-w-0 flex-col gap-10 lg:col-start-1 lg:row-start-1">
          <Cover
            imageUrl={event.coverImageUrl}
            slug={event.slug}
            sizes="(min-width: 1024px) 760px, 100vw"
            priority
            className="aspect-[21/9] overflow-hidden rounded-[14px]"
          />
          {event.description && (
            <DetailBlock title={t("details.presentation")}>
              <RichText html={event.description} />
            </DetailBlock>
          )}
          {event.speakers.length > 0 && (
            <DetailBlock title={t("details.speakers")}>
              <ul className="list-disc pl-[18px] leading-[1.9]">
                {event.speakers.map((speaker) => (
                  <li key={speaker.name}>{speakerLabel(speaker)}</li>
                ))}
              </ul>
            </DetailBlock>
          )}
          <DetailBlock title={t("details.organizer")}>
            <p>{event.organizer}</p>
          </DetailBlock>
          {event.canRegister && event.registrationMode === "internal" && (
            <RegistrationForm slug={event.slug} title={event.title} />
          )}
        </div>
      </Container>
      <EventJsonLd event={event} />
    </>
  );
}

export function EventDetailsSkeleton() {
  return (
    <PageSkeleton>
      <Container aria-hidden className={LAYOUT}>
        <Skeleton className="h-64 lg:col-start-2 lg:row-start-1" />
        <div className="flex flex-col gap-10 lg:col-start-1 lg:row-start-1">
          <Skeleton className="aspect-[21/9] rounded-[14px]" />
          <Skeleton className="h-32" />
        </div>
      </Container>
    </PageSkeleton>
  );
}
