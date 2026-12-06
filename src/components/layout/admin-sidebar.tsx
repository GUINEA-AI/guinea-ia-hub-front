import { useTranslations } from "next-intl";
import { Logo } from "./logo";
import type { NavEntry } from "./mobile-nav";
import { NavLink } from "./nav-link";

/** Barre latérale du back-office, à partir de `lg`. En dessous, le menu passe dans l'en-tête. */
export function AdminSidebar({ items }: Readonly<{ items: readonly NavEntry[] }>) {
  const t = useTranslations("Admin.nav");

  return (
    <aside className="bg-card sticky top-0 hidden h-svh w-60 shrink-0 flex-col gap-6 border-r px-4 py-5 lg:flex">
      <Logo className="px-2" />
      <nav aria-label={t("label")} className="flex flex-col gap-1">
        {items.map((item) => (
          <NavLink
            key={item.href}
            href={item.href}
            exact={item.exact}
            className="text-muted-foreground hover:text-foreground aria-[current=page]:text-primary rounded-md px-2 py-2 text-sm font-medium decoration-2 underline-offset-[6px] aria-[current=page]:underline"
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
