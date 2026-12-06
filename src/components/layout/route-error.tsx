"use client";

import { TriangleAlertIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { buttonLinkVariants } from "@/components/common/button-link";
import { EmptyState } from "@/components/common/empty-state";
import { cn } from "@/lib/utils";

export type RouteErrorProps = { error: unknown; retry: () => void };

/** Contenu des `error.tsx` : l'erreur est journalisée, le visiteur peut réessayer. */
export function RouteError({ error, retry }: Readonly<RouteErrorProps>) {
  const t = useTranslations("Errors");

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <EmptyState icon={TriangleAlertIcon} title={t("title")} description={t("description")}>
      <button
        type="button"
        onClick={retry}
        className={cn(buttonLinkVariants({ variant: "primary" }), "mt-2")}
      >
        {t("retry")}
      </button>
    </EmptyState>
  );
}
