import type { Messages } from "next-intl";
import { ADMIN_HOME } from "@/core/auth/paths";
import { can, type CurrentUser, type Permission } from "@/core/auth/user";
import { isModuleEnabled, type ModuleId } from "./modules";

export type NavItem = {
  href: string;
  labelKey: `Nav.${keyof Messages["Nav"]}`;
  module: ModuleId;
};

export type NavGroup = {
  titleKey: `Footer.${keyof Messages["Footer"]}`;
  items: readonly NavItem[];
};

const routes = {
  home: { href: "/", labelKey: "Nav.home", module: "home" },
  about: { href: "/a-propos", labelKey: "Nav.about", module: "about" },
  events: { href: "/evenements", labelKey: "Nav.events", module: "events" },
  news: { href: "/actualites", labelKey: "Nav.news", module: "news" },
  projects: { href: "/projets", labelKey: "Nav.projects", module: "projects" },
  resources: { href: "/ressources", labelKey: "Nav.resources", module: "resources" },
  join: { href: "/rejoindre", labelKey: "Nav.join", module: "membership" },
  contact: { href: "/contact", labelKey: "Nav.contact", module: "contact" },
} as const satisfies Record<string, NavItem>;

/** Navigation principale, dans l'ordre de la maquette. */
export const mainNav: readonly NavItem[] = [
  routes.home,
  routes.about,
  routes.events,
  routes.projects,
  routes.resources,
  routes.news,
];

/** Bouton « Rejoindre » du header et du menu mobile. */
export const joinItem: NavItem = routes.join;

export const footerNav: readonly NavGroup[] = [
  {
    titleKey: "Footer.discover",
    items: [routes.about, routes.events, routes.projects, routes.news],
  },
  {
    titleKey: "Footer.participate",
    items: [{ ...routes.join, labelKey: "Nav.joinCommunity" }, routes.resources],
  },
  {
    titleKey: "Footer.contact",
    items: [{ ...routes.contact, labelKey: "Nav.writeUs" }],
  },
];

export function getNavItems(items: readonly NavItem[] = mainNav): NavItem[] {
  return items.filter((item) => isModuleEnabled(item.module));
}

/** Les groupes du footer, sans les liens des modules inactifs ni les groupes vides. */
export function getFooterNav(groups: readonly NavGroup[] = footerNav): NavGroup[] {
  return groups
    .map((group) => ({ ...group, items: getNavItems(group.items) }))
    .filter((group) => group.items.length > 0);
}

export function getJoinItem(item: NavItem = joinItem): NavItem | undefined {
  return isModuleEnabled(item.module) ? item : undefined;
}

/** Pages du back-office, sans la langue. */
export const adminRoutes = {
  dashboard: ADMIN_HOME,
  events: `${ADMIN_HOME}/evenements`,
  newEvent: `${ADMIN_HOME}/evenements/nouveau`,
  event: (id: string) => `${ADMIN_HOME}/evenements/${encodeURIComponent(id)}`,
  registrations: (id: string) => `${ADMIN_HOME}/evenements/${encodeURIComponent(id)}/inscrits`,
  registrationsExport: (id: string) =>
    `${ADMIN_HOME}/evenements/${encodeURIComponent(id)}/inscrits/export`,
  news: `${ADMIN_HOME}/actualites`,
  newArticle: `${ADMIN_HOME}/actualites/nouveau`,
  article: (id: string) => `${ADMIN_HOME}/actualites/${encodeURIComponent(id)}`,
  memberships: `${ADMIN_HOME}/adhesions`,
  membership: (id: string) => `${ADMIN_HOME}/adhesions/${encodeURIComponent(id)}`,
  membershipsExport: `${ADMIN_HOME}/adhesions/export`,
  messages: `${ADMIN_HOME}/messages`,
  users: `${ADMIN_HOME}/utilisateurs`,
  newUser: `${ADMIN_HOME}/utilisateurs/nouveau`,
  user: (id: string) => `${ADMIN_HOME}/utilisateurs/${encodeURIComponent(id)}`,
  roles: `${ADMIN_HOME}/roles`,
  newRole: `${ADMIN_HOME}/roles/nouveau`,
  role: (id: number) => `${ADMIN_HOME}/roles/${id}`,
  audit: `${ADMIN_HOME}/journal`,
  message: (id: string) => `${ADMIN_HOME}/messages/${encodeURIComponent(id)}`,
  about: `${ADMIN_HOME}/a-propos`,
  team: `${ADMIN_HOME}/equipe`,
  newTeamMember: `${ADMIN_HOME}/equipe/nouveau`,
  teamMember: (id: string) => `${ADMIN_HOME}/equipe/${encodeURIComponent(id)}`,
  keyFigures: `${ADMIN_HOME}/chiffres-cles`,
  settings: `${ADMIN_HOME}/parametres`,
} as const;

/**
 * Icône d'une entrée, par son nom : la barre latérale est un composant client, qui ne peut pas
 * recevoir de composant React en prop depuis le serveur.
 */
export type AdminNavIcon =
  | "dashboard"
  | "events"
  | "news"
  | "memberships"
  | "messages"
  | "about"
  | "team"
  | "figures"
  | "settings"
  | "users"
  | "roles"
  | "audit";

export type AdminNavItem = {
  href: string;
  labelKey: `Admin.nav.items.${keyof Messages["Admin"]["nav"]["items"]}`;
  icon: AdminNavIcon;
  /** L'entrée n'apparaît qu'avec cette permission. */
  permission: Permission;
  /** Actif seulement sur ce chemin exact, pas sur ses sous-pages. */
  exact?: boolean;
};

export type AdminNavGroup = {
  titleKey: `Admin.nav.groups.${keyof Messages["Admin"]["nav"]["groups"]}`;
  items: readonly AdminNavItem[];
};

/** Barre latérale du back-office, par rubriques. */
export const adminNav: readonly AdminNavGroup[] = [
  {
    titleKey: "Admin.nav.groups.overview",
    items: [
      {
        href: adminRoutes.dashboard,
        labelKey: "Admin.nav.items.dashboard",
        icon: "dashboard",
        permission: "dashboard:read",
        exact: true,
      },
    ],
  },
  {
    titleKey: "Admin.nav.groups.content",
    items: [
      {
        href: adminRoutes.events,
        labelKey: "Admin.nav.items.events",
        icon: "events",
        permission: "events:read",
      },
      {
        href: adminRoutes.news,
        labelKey: "Admin.nav.items.news",
        icon: "news",
        permission: "news:read",
      },
    ],
  },
  {
    titleKey: "Admin.nav.groups.requests",
    items: [
      {
        href: adminRoutes.memberships,
        labelKey: "Admin.nav.items.memberships",
        icon: "memberships",
        permission: "membership:read",
      },
      {
        href: adminRoutes.messages,
        labelKey: "Admin.nav.items.messages",
        icon: "messages",
        permission: "contact:read",
      },
    ],
  },
  {
    titleKey: "Admin.nav.groups.site",
    items: [
      {
        href: adminRoutes.about,
        labelKey: "Admin.nav.items.about",
        icon: "about",
        permission: "site:manage",
      },
      {
        href: adminRoutes.team,
        labelKey: "Admin.nav.items.team",
        icon: "team",
        permission: "site:manage",
      },
      {
        href: adminRoutes.keyFigures,
        labelKey: "Admin.nav.items.keyFigures",
        icon: "figures",
        permission: "site:manage",
      },
      {
        href: adminRoutes.settings,
        labelKey: "Admin.nav.items.settings",
        icon: "settings",
        permission: "site:manage",
      },
    ],
  },
  {
    titleKey: "Admin.nav.groups.administration",
    items: [
      {
        href: adminRoutes.users,
        labelKey: "Admin.nav.items.users",
        icon: "users",
        permission: "users:manage",
      },
      {
        href: adminRoutes.roles,
        labelKey: "Admin.nav.items.roles",
        icon: "roles",
        permission: "users:manage",
      },
      {
        href: adminRoutes.audit,
        labelKey: "Admin.nav.items.audit",
        icon: "audit",
        permission: "audit:read",
      },
    ],
  },
];

/** Les entrées que l'utilisateur a le droit de voir, sans les rubriques devenues vides. */
export function getAdminNav(
  user: Pick<CurrentUser, "permissions">,
  groups: readonly AdminNavGroup[] = adminNav,
): AdminNavGroup[] {
  return groups
    .map((group) => ({ ...group, items: group.items.filter((item) => can(user, item.permission)) }))
    .filter((group) => group.items.length > 0);
}
