"use client";

import { Link, usePathname } from "@/i18n/navigation";

/** Une rubrique reste active sur ses sous-pages (`/evenements/atelier`), sauf l'accueil. */
export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

type NavLinkProps = Omit<React.ComponentProps<typeof Link>, "href"> & { href: string };

// Le style actif passe par la variante aria-[current=page]: côté appelant.
export function NavLink({ href, ...props }: Readonly<NavLinkProps>) {
  const pathname = usePathname();

  return (
    <Link href={href} aria-current={isActivePath(pathname, href) ? "page" : undefined} {...props} />
  );
}
