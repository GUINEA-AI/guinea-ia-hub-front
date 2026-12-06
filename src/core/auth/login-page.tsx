import { ArrowLeftIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Logo } from "@/components/layout/logo";
import { MAIN_CONTENT_ID, SkipLink } from "@/components/layout/skip-link";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Link } from "@/i18n/navigation";

// Nid d'abeilles des bannières Guinea AI (hexagones à plat, rayon 28) : un hexagone et l'arête
// horizontale qui le relie au suivant suffisent à paver le motif.
const HEX_PATH = "M14 0H42L56 24.25L42 48.5H14L0 24.25Z M56 24.25H84";

function HexPattern() {
  return (
    <svg
      aria-hidden
      className="absolute inset-0 size-full [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)] text-white/15"
    >
      <defs>
        <pattern id="login-hex" width="84" height="48.5" patternUnits="userSpaceOnUse">
          <path d={HEX_PATH} fill="none" stroke="currentColor" strokeWidth="1.5" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#login-hex)" />
    </svg>
  );
}

/** Panneau de marque, à gauche à partir de `lg` : le motif et le slogan des bannières. */
function BrandPanel() {
  const t = useTranslations("Admin.auth");

  return (
    <div className="bg-blue dark:bg-blue-soft relative hidden overflow-hidden text-white lg:flex lg:flex-col lg:justify-end">
      <HexPattern />
      <div className="from-green-deep/70 absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t to-transparent" />
      <div className="relative max-w-[560px] p-12">
        <p className="font-heading text-[34px] leading-tight font-extrabold">
          {t.rich("panelTitle", {
            muted: (chunks) => <span className="text-white/80">{chunks}</span>,
          })}
        </p>
        <p className="mt-4 text-lg text-white/90">{t("panelDescription")}</p>
      </div>
    </div>
  );
}

/** Page de connexion : panneau de marque à gauche, formulaire à droite, sans barre latérale. */
export function LoginPage({ children }: Readonly<{ children: React.ReactNode }>) {
  const t = useTranslations("Admin.auth");

  return (
    <>
      <SkipLink />
      <div className="grid min-h-svh flex-1 lg:grid-cols-2">
        <BrandPanel />
        <div className="flex flex-col px-5 py-5 lg:px-12">
          <header className="flex items-center justify-between gap-4">
            <Logo />
            <ThemeToggle />
          </header>
          <main
            id={MAIN_CONTENT_ID}
            tabIndex={-1}
            className="flex flex-1 items-center justify-center py-12 outline-none"
          >
            <div className="w-full max-w-[448px]">
              <p className="text-muted-foreground text-xs font-semibold tracking-[0.25em] uppercase">
                {t("eyebrow")}
              </p>
              <h1 className="mt-3 text-[40px] leading-tight font-extrabold">{t("title")}</h1>
              <p className="text-muted-foreground mt-3 mb-10">{t("description")}</p>
              {children}
              <p className="text-muted-foreground mt-8 text-sm">{t("noAccount")}</p>
              <Link
                href="/"
                className="text-primary mt-8 inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
              >
                <ArrowLeftIcon aria-hidden className="size-4" />
                {t("backToSite")}
              </Link>
            </div>
          </main>
        </div>
      </div>
    </>
  );
}
