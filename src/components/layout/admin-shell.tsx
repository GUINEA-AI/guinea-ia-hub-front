import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminNav } from "@/config/navigation";
import type { CurrentUser } from "@/core/auth/user";
import { AdminHeader } from "./admin-header";
import { AdminSidebar, type AdminNavSection } from "./admin-sidebar";
import { MAIN_CONTENT_ID, SkipLink } from "./skip-link";

/** Habillage de l'espace connecté : barre latérale selon les droits, en-tête, contenu. */
export function AdminShell({
  user,
  children,
}: Readonly<{ user: CurrentUser; children: React.ReactNode }>) {
  const t = useTranslations();
  const sections: AdminNavSection[] = getAdminNav(user).map((group) => ({
    title: t(group.titleKey),
    items: group.items.map(({ href, labelKey, icon, exact }) => ({
      href,
      label: t(labelKey),
      icon,
      exact,
    })),
  }));
  // Le menu mobile garde une liste simple.
  const items = sections.flatMap((section) => section.items);

  return (
    <>
      <SkipLink />
      <div className="flex flex-1">
        <AdminSidebar sections={sections} />
        <div className="flex min-w-0 flex-1 flex-col">
          <AdminHeader user={user} items={items} />
          <main
            id={MAIN_CONTENT_ID}
            tabIndex={-1}
            className="w-full max-w-[1180px] flex-1 px-5 py-8 outline-none lg:px-8"
          >
            {children}
          </main>
        </div>
      </div>
    </>
  );
}

const ROWS = ["first", "second", "third", "fourth", "fifth"] as const;

/** Squelette d'une page du back-office : un titre puis les lignes d'un tableau. */
export function AdminSkeleton() {
  const t = useTranslations("Common");

  return (
    <div role="status" className="w-full">
      <span className="sr-only">{t("loading")}</span>
      <div aria-hidden>
        <Skeleton className="h-8 w-64" />
        <Skeleton className="mt-3 h-5 w-96 max-w-full" />
        <div className="mt-8 flex flex-col gap-3">
          {ROWS.map((row) => (
            <Skeleton key={row} className="h-12" />
          ))}
        </div>
      </div>
    </div>
  );
}
