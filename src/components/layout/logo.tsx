import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type LogoProps = {
  /** `on-dark` pour un fond sombre (barre latérale de l'admin). */
  variant?: "default" | "on-dark";
  href?: string;
  className?: string;
};

export function Logo({ variant = "default", href = "/", className }: Readonly<LogoProps>) {
  const t = useTranslations("Logo");
  const onDark = variant === "on-dark";

  return (
    // Pas d'aria-label : le nom accessible doit contenir le texte visible (WCAG 2.5.3).
    <Link href={href} className={cn("flex shrink-0 items-center gap-2.5 rounded-sm", className)}>
      <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden>
        <rect
          width="40"
          height="40"
          rx="9"
          fill={onDark ? "rgb(255 255 255 / 0.1)" : "var(--primary)"}
        />
        <path
          d="M11 27 20 12l9 15"
          fill="none"
          stroke="#fff"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path d="M14.5 21.5h11" stroke="#fff" strokeWidth="2.4" />
        <circle cx="20" cy="12" r="3" fill="var(--flag-yellow)" />
        <circle cx="11" cy="27" r="3" fill="#fff" />
        <circle cx="29" cy="27" r="3" fill="var(--flag-red)" />
      </svg>
      <span>
        <span
          className={cn(
            "font-heading block text-[17px] font-extrabold tracking-[-0.02em]",
            onDark && "text-white",
          )}
        >
          {t("name")}
        </span>
        <span
          className={cn(
            "-mt-0.5 block font-mono text-[10px] tracking-widest uppercase",
            onDark ? "text-hero-muted" : "text-muted-foreground",
          )}
        >
          {t("tagline")}
        </span>
        <span className="sr-only"> {t("homeLabel")}</span>
      </span>
    </Link>
  );
}
