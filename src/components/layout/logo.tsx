import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

// Proportions du viewBox des SVG (public/logo-horizontal*.svg).
const WIDTH = 1300;
const HEIGHT = 396;

type LogoProps = {
  /** `on-dark` pour un fond sombre (barre latérale de l'admin). */
  variant?: "default" | "on-dark";
  href?: string;
  className?: string;
};

export function Logo({ variant = "default", href = "/", className }: Readonly<LogoProps>) {
  const t = useTranslations("Logo");
  const onDark = variant === "on-dark";
  const image = "h-full w-auto";

  return (
    // Images décoratives : le nom accessible vient du texte masqué, identique à celui du logo.
    <Link href={href} className={cn("flex h-11 shrink-0 items-center rounded-sm", className)}>
      {!onDark && (
        <Image
          src="/logo-horizontal.svg"
          alt=""
          width={WIDTH}
          height={HEIGHT}
          className={cn(image, "dark:hidden")}
        />
      )}
      <Image
        src="/logo-horizontal-dark.svg"
        alt=""
        width={WIDTH}
        height={HEIGHT}
        className={cn(image, !onDark && "hidden dark:block")}
      />
      <span className="sr-only">
        {t("name")}, {t("tagline")} {t("homeLabel")}
      </span>
    </Link>
  );
}
