import { BookOpenIcon, CompassIcon, UsersIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

// En Phase 1, « Apprendre » mène aux événements (ateliers, formations) : Ressources arrive en Phase 2.
const PATHS = [
  { key: "discover", href: "/a-propos", icon: CompassIcon },
  { key: "learn", href: "/evenements", icon: BookOpenIcon },
  { key: "participate", href: "/rejoindre", icon: UsersIcon },
] as const;

export function Paths() {
  const t = useTranslations("Home.paths");

  return (
    <ul className="grid gap-[18px] md:grid-cols-3">
      {PATHS.map(({ key, href, icon: Icon }) => (
        <li key={key} className="flex">
          <Link
            href={href}
            className="bg-card hover:border-primary flex w-full flex-col gap-3 rounded-lg border p-[26px] transition motion-safe:hover:-translate-y-0.5"
          >
            <span className="bg-accent text-primary flex size-11 items-center justify-center rounded-[10px]">
              <Icon aria-hidden className="size-[22px]" />
            </span>
            <h3 className="text-[19px] font-bold">{t(`${key}.title`)}</h3>
            <p className="text-muted-foreground text-[14.5px]">{t(`${key}.description`)}</p>
            <span className="text-primary mt-auto pt-1.5 text-sm font-semibold">
              {t(`${key}.cta`)} <span aria-hidden>→</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
