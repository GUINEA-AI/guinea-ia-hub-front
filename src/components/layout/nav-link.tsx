"use client";

import { Suspense } from "react";
import { Link, usePathname } from "@/i18n/navigation";

/**
 * Une rubrique reste active sur ses sous-pages (`/evenements/atelier`), sauf l'accueil et les
 * liens `exact` (le tableau de bord `/admin`).
 */
export function isActivePath(pathname: string, href: string, exact = false): boolean {
  if (exact || href === "/") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

type NavLinkProps = Omit<React.ComponentProps<typeof Link>, "href"> & {
  href: string;
  exact?: boolean;
};

function ActiveNavLink({ href, exact, ...props }: Readonly<NavLinkProps>) {
  const pathname = usePathname();

  return (
    <Link
      href={href}
      aria-current={isActivePath(pathname, href, exact) ? "page" : undefined}
      {...props}
    />
  );
}

// Sur une route dynamique (/evenements/[slug]), le chemin n'est connu qu'à la requête :
// la coquille statique affiche le lien sans état actif, l'état actif arrive en streaming.
// Le style actif passe par la variante aria-[current=page]: côté appelant.
export function NavLink({ exact, ...props }: Readonly<NavLinkProps>) {
  return (
    <Suspense fallback={<Link {...props} />}>
      <ActiveNavLink exact={exact} {...props} />
    </Suspense>
  );
}
