import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Container } from "@/components/common/container";
import { CtaBand } from "@/components/common/cta-band";
import { Section } from "@/components/common/section";
import { getUpcomingEvents } from "@/features/events/api";
import { EventListSkeleton, UpcomingEvents } from "@/features/events/components/upcoming-events";
import { Hero } from "@/features/home/components/hero";
import { NextEventCard, NextEventCardSkeleton } from "@/features/home/components/next-event-card";
import { Paths } from "@/features/home/components/paths";
import { KeyFigures, StatBandSkeleton } from "@/features/home/components/stat-band";
import { LatestNews, NewsGridSkeleton } from "@/features/news/components/latest-news";
import { pageMetadata } from "@/lib/metadata";

const LIST_SIZE = 3;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  return pageMetadata({ description: t("description"), href: "/" });
}

async function NextEvent() {
  const [event] = await getUpcomingEvents({ limit: 1 });
  return <NextEventCard event={event} />;
}

export default function HomePage() {
  const t = useTranslations("Home");

  return (
    <>
      <Hero>
        <Suspense fallback={<NextEventCardSkeleton />}>
          <NextEvent />
        </Suspense>
      </Hero>

      <Section eyebrow={t("paths.eyebrow")} title={t("paths.title")}>
        <Paths />
      </Section>

      <Section
        alt
        eyebrow={t("events.eyebrow")}
        title={t("events.title")}
        action={{ href: "/evenements", label: t("events.all") }}
      >
        <Suspense fallback={<EventListSkeleton count={LIST_SIZE} />}>
          <UpcomingEvents limit={LIST_SIZE} />
        </Suspense>
      </Section>

      <Container className="py-16">
        <Suspense fallback={<StatBandSkeleton />}>
          <KeyFigures />
        </Suspense>
      </Container>

      <Section
        alt
        eyebrow={t("news.eyebrow")}
        title={t("news.title")}
        action={{ href: "/actualites", label: t("news.all") }}
      >
        <Suspense fallback={<NewsGridSkeleton count={LIST_SIZE} />}>
          <LatestNews limit={LIST_SIZE} />
        </Suspense>
      </Section>

      <Container className="py-16">
        <CtaBand
          title={t("cta.title")}
          description={t("cta.description")}
          actions={[{ href: "/rejoindre", label: t("cta.join") }]}
        />
      </Container>
    </>
  );
}
