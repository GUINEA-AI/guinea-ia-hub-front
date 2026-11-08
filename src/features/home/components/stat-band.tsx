import { useFormatter, useTranslations } from "next-intl";
import { useId } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { getStats } from "../api";
import type { Stats } from "../schema";

const STAT_KEYS = ["members", "events", "projects", "regions"] as const satisfies (keyof Stats)[];

const BAND = "bg-card grid grid-cols-2 rounded-lg border md:grid-cols-4";
// Bordures intérieures : une seule ligne sur desktop, une grille 2 × 2 sur mobile.
const CELL =
  "border-l p-[22px] nth-[2n+1]:border-l-0 nth-[n+3]:border-t md:nth-[n+3]:border-t-0 md:nth-3:border-l";

export function StatBand({ stats }: Readonly<{ stats: Stats }>) {
  const t = useTranslations("Home.stats");
  const format = useFormatter();
  const headingId = useId();

  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className="sr-only">
        {t("title")}
      </h2>
      <dl className={BAND}>
        {STAT_KEYS.map((key) => (
          <div key={key} className={cn(CELL, "flex flex-col-reverse")}>
            <dt className="text-muted-foreground text-[13.5px]">{t(key)}</dt>
            <dd className="font-heading text-primary text-[30px] font-extrabold tabular-nums">
              {format.number(stats[key])}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Les chiffres clés, chargés côté serveur. À envelopper dans un Suspense. */
export async function KeyFigures() {
  return <StatBand stats={await getStats()} />;
}

export function StatBandSkeleton() {
  return (
    <div className={BAND} aria-hidden>
      {STAT_KEYS.map((key) => (
        <div key={key} className={CELL}>
          <Skeleton className="h-9 w-20" />
          <Skeleton className="mt-2 h-4 w-32" />
        </div>
      ))}
    </div>
  );
}
