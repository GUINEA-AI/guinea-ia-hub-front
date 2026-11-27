import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

// En Phase 1, « Apprendre » mène aux événements (ateliers, formations) : Ressources arrive en Phase 2.
const PATHS = [
  { key: "discover", href: "/a-propos" },
  { key: "learn", href: "/evenements" },
  { key: "participate", href: "/rejoindre" },
] as const;

export function Paths() {
  const t = useTranslations("Home.paths");

  return (
    <ul className="grid gap-8 md:grid-cols-3">
      {PATHS.map(({ key, href }) => (
        <li key={key} className="border-primary flex flex-col gap-2 border-t-2 pt-5">
          <h3 className="text-[19px] font-bold">{t(`${key}.title`)}</h3>
          <p className="text-muted-foreground text-[15px]">{t(`${key}.description`)}</p>
          <Link
            href={href}
            className="text-primary mt-auto w-fit pt-1 text-sm font-semibold underline underline-offset-4 hover:no-underline"
          >
            {t(`${key}.cta`)}
          </Link>
        </li>
      ))}
    </ul>
  );
}
