"use client";

import { TriangleAlertIcon } from "lucide-react";
import { catchError, type ErrorInfo } from "next/error";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { cn } from "@/lib/utils";
import { buttonLinkVariants } from "./button-link";
import { EmptyState } from "./empty-state";

/**
 * Comment une section en échec se présente :
 * - `block` : un encart « Cette section n'a pas pu être chargée », avec « Réessayer » ;
 * - `inline` : la même chose sur une ligne, pour un petit bloc (une ligne du Hero) ;
 * - `hidden` : rien, pour un contenu secondaire dont l'absence ne gêne pas (« Prochains rendez-vous »).
 */
export type SectionErrorVariant = "block" | "inline" | "hidden";

type SectionErrorProps = { variant: SectionErrorVariant; error: unknown; retry: () => void };

export function SectionError({ variant, error, retry }: Readonly<SectionErrorProps>) {
  const t = useTranslations("Errors");

  useEffect(() => {
    console.error(error);
  }, [error]);

  if (variant === "hidden") return null;

  const retryButton = (
    <button
      type="button"
      onClick={retry}
      className={cn(buttonLinkVariants({ variant: variant === "block" ? "outline" : "ghost" }))}
    >
      {t("retry")}
    </button>
  );

  if (variant === "inline") {
    return (
      <div role="alert" className="text-muted-foreground flex flex-wrap items-center gap-3 text-sm">
        <TriangleAlertIcon aria-hidden className="text-primary size-4 shrink-0" />
        <span>{t("sectionTitle")}</span>
        {retryButton}
      </div>
    );
  }
  return (
    <div role="alert">
      <EmptyState
        icon={TriangleAlertIcon}
        title={t("sectionTitle")}
        description={t("sectionDescription")}
      >
        {retryButton}
      </EmptyState>
    </div>
  );
}

function SectionErrorFallback(
  { variant = "block" }: { variant?: SectionErrorVariant },
  { error, retry }: ErrorInfo,
) {
  return <SectionError variant={variant} error={error} retry={retry} />;
}

/**
 * Barrière d'erreur d'une section : son échec reste dans la section, le reste de la page s'affiche.
 * `notFound()` et `redirect()` la traversent (catchError les laisse à Next). « Réessayer »
 * recharge les données de la section.
 */
export const SectionErrorBoundary = catchError(SectionErrorFallback);
