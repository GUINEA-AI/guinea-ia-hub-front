import { useTranslations } from "next-intl";

export const MAIN_CONTENT_ID = "contenu";

export function SkipLink() {
  const t = useTranslations("Common");

  return (
    <a
      href={`#${MAIN_CONTENT_ID}`}
      className="bg-primary text-primary-foreground sr-only z-50 rounded-lg px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
    >
      {t("skipToContent")}
    </a>
  );
}
