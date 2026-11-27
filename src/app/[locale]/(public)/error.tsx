"use client";

import { TriangleAlertIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { Container } from "@/components/common/container";
import { EmptyState } from "@/components/common/empty-state";
import { buttonLinkVariants } from "@/components/common/button-link";
import { cn } from "@/lib/utils";

type ErrorProps = { error: unknown; retry: () => void };

export default function PublicError({ error, retry }: Readonly<ErrorProps>) {
  const t = useTranslations("Errors");

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container className="py-16">
      <EmptyState icon={TriangleAlertIcon} title={t("title")} description={t("description")}>
        <button
          type="button"
          onClick={retry}
          className={cn(buttonLinkVariants({ variant: "primary" }), "mt-2")}
        >
          {t("retry")}
        </button>
      </EmptyState>
    </Container>
  );
}
