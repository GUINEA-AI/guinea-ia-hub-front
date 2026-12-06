import { ArrowLeftIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Logo } from "@/components/layout/logo";
import { MAIN_CONTENT_ID, SkipLink } from "@/components/layout/skip-link";
import { Link } from "@/i18n/navigation";

/** Habillage de la page de connexion : logo, titre et retour au site, sans barre latérale. */
export function LoginPage({ children }: Readonly<{ children: React.ReactNode }>) {
  const t = useTranslations("Admin.auth");

  return (
    <>
      <SkipLink />
      <main
        id={MAIN_CONTENT_ID}
        tabIndex={-1}
        className="flex flex-1 items-center justify-center px-5 py-16 outline-none"
      >
        <div className="w-full max-w-[400px]">
          <Logo />
          <h1 className="mt-8 text-[28px] leading-tight font-extrabold">{t("title")}</h1>
          <p className="text-muted-foreground mt-2 mb-8">{t("description")}</p>
          {children}
          <Link
            href="/"
            className="text-primary mt-8 inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
          >
            <ArrowLeftIcon aria-hidden className="size-4" />
            {t("backToSite")}
          </Link>
        </div>
      </main>
    </>
  );
}
