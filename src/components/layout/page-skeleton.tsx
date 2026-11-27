import { useTranslations } from "next-intl";
import { Container } from "@/components/common/container";
import { Skeleton } from "@/components/ui/skeleton";

const CARDS = ["first", "second", "third"] as const;

/**
 * Squelette d'une page : en-tête puis trois blocs. Sert à loading.tsx et aux fiches en Suspense.
 * `children` remplace les trois blocs par la forme propre à une fiche.
 */
export function PageSkeleton({ children }: Readonly<{ children?: React.ReactNode }>) {
  const t = useTranslations("Common");

  return (
    <div role="status">
      <span className="sr-only">{t("loading")}</span>
      <div aria-hidden className="bg-card border-b">
        <Container className="pt-11 pb-9">
          <Skeleton className="h-3 w-40" />
          <Skeleton className="mt-5 h-10 w-2/3" />
          <Skeleton className="mt-4 h-5 w-1/2" />
        </Container>
      </div>
      {children ?? (
        <Container aria-hidden className="grid gap-5 py-16 md:grid-cols-3">
          {CARDS.map((card) => (
            <Skeleton key={card} className="h-48 rounded-lg" />
          ))}
        </Container>
      )}
    </div>
  );
}
