import type { Messages } from "next-intl";
import { isModuleEnabled, type ModuleId } from "./modules";

export type NavItem = {
  href: string;
  labelKey: `Nav.${keyof Messages["Nav"]}`;
  module: ModuleId;
};

export const navItems: readonly NavItem[] = [
  { href: "/", labelKey: "Nav.home", module: "home" },
  { href: "/a-propos", labelKey: "Nav.about", module: "about" },
  { href: "/evenements", labelKey: "Nav.events", module: "events" },
  { href: "/actualites", labelKey: "Nav.news", module: "news" },
  { href: "/projets", labelKey: "Nav.projects", module: "projects" },
  { href: "/ressources", labelKey: "Nav.resources", module: "resources" },
  { href: "/adhesion", labelKey: "Nav.membership", module: "membership" },
  { href: "/contact", labelKey: "Nav.contact", module: "contact" },
];

export function getNavItems(items: readonly NavItem[] = navItems): NavItem[] {
  return items.filter((item) => isModuleEnabled(item.module));
}
