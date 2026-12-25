"use client";

import {
  CalendarDaysIcon,
  ChevronDownIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  HashIcon,
  InboxIcon,
  InfoIcon,
  LayoutDashboardIcon,
  NewspaperIcon,
  UserPlusIcon,
  ScrollTextIcon,
  SettingsIcon,
  ShieldCheckIcon,
  UserCogIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useId, useState, useSyncExternalStore } from "react";
import type { AdminNavIcon } from "@/config/navigation";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import type { NavEntry } from "./mobile-nav";
import { NavLink } from "./nav-link";

export type AdminNavEntry = NavEntry & { icon: AdminNavIcon };
export type AdminNavSection = { title: string; items: readonly AdminNavEntry[] };

const ICONS: Record<AdminNavIcon, LucideIcon> = {
  dashboard: LayoutDashboardIcon,
  events: CalendarDaysIcon,
  news: NewspaperIcon,
  memberships: UserPlusIcon,
  messages: InboxIcon,
  about: InfoIcon,
  team: UsersIcon,
  figures: HashIcon,
  settings: SettingsIcon,
  users: UserCogIcon,
  roles: ShieldCheckIcon,
  audit: ScrollTextIcon,
};

// Barre réduite ou non : une préférence du navigateur, gardée dans localStorage. La mémoire prend
// le relais quand le stockage est indisponible (navigation privée, données bloquées).
const STORAGE_KEY = "gia-admin-sidebar";
const listeners = new Set<() => void>();
let collapsedInMemory = false;

function readCollapsed(): boolean {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === null ? collapsedInMemory : stored === "collapsed";
  } catch {
    return collapsedInMemory;
  }
}

function writeCollapsed(collapsed: boolean) {
  collapsedInMemory = collapsed;
  try {
    localStorage.setItem(STORAGE_KEY, collapsed ? "collapsed" : "expanded");
  } catch {
    // Stockage indisponible : la préférence ne vaut que pour cette page.
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  globalThis.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    globalThis.removeEventListener("storage", listener);
  };
}

/** Le rendu serveur montre la barre dépliée ; la préférence s'applique à l'hydratation. */
function useCollapsed() {
  return useSyncExternalStore(subscribe, readCollapsed, () => false);
}

const LINK_CLASS =
  "text-muted-foreground hover:bg-secondary hover:text-foreground aria-[current=page]:bg-secondary aria-[current=page]:text-foreground flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium aria-[current=page]:font-semibold";

function SidebarLink({ item, collapsed }: Readonly<{ item: AdminNavEntry; collapsed: boolean }>) {
  const Icon = ICONS[item.icon];

  return (
    <NavLink
      href={item.href}
      exact={item.exact}
      title={collapsed ? item.label : undefined}
      className={cn(LINK_CLASS, collapsed && "justify-center px-0")}
    >
      <Icon aria-hidden className="size-[18px] shrink-0" />
      <span className={cn("truncate", collapsed && "sr-only")}>{item.label}</span>
    </NavLink>
  );
}

function SidebarSection({
  section,
  collapsed,
}: Readonly<{ section: AdminNavSection; collapsed: boolean }>) {
  const [open, setOpen] = useState(true);
  const listId = useId();
  const expanded = open || collapsed;

  return (
    <div>
      {collapsed ? (
        <hr className="mx-2 my-2" />
      ) : (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen(!open)}
          className="text-muted-foreground hover:text-foreground flex h-9 w-full items-center justify-between rounded-md px-3 text-xs font-semibold tracking-wider uppercase"
        >
          {section.title}
          <ChevronDownIcon
            aria-hidden
            className={cn("size-4 transition-transform", !open && "-rotate-90")}
          />
        </button>
      )}
      <ul id={listId} hidden={!expanded} className="flex flex-col gap-1">
        {section.items.map((item) => (
          <li key={item.href}>
            <SidebarLink item={item} collapsed={collapsed} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Barre latérale du back-office, à partir de `lg`. En dessous, le menu passe dans l'en-tête. */
export function AdminSidebar({ sections }: Readonly<{ sections: readonly AdminNavSection[] }>) {
  const t = useTranslations("Admin.nav");
  const tLogo = useTranslations("Logo");
  const collapsed = useCollapsed();
  const ToggleIcon = collapsed ? ChevronsRightIcon : ChevronsLeftIcon;

  return (
    <aside
      className={cn(
        "bg-card sticky top-0 hidden h-svh shrink-0 flex-col border-r transition-[width] lg:flex",
        collapsed ? "w-[72px]" : "w-64",
      )}
    >
      <div className="flex h-[68px] shrink-0 items-center border-b px-4">
        {collapsed ? (
          <Link href="/" className="mx-auto rounded-sm">
            <Image src="/pictogramme.png" alt="" width={40} height={40} className="size-10" />
            <span className="sr-only">
              {tLogo("name")} {tLogo("homeLabel")}
            </span>
          </Link>
        ) : (
          <Logo className="h-10" />
        )}
      </div>
      <nav aria-label={t("label")} className="flex flex-1 flex-col gap-3 overflow-y-auto px-3 py-4">
        {sections.map((section) => (
          <SidebarSection key={section.title} section={section} collapsed={collapsed} />
        ))}
      </nav>
      <div className={cn("flex border-t p-3", collapsed ? "justify-center" : "justify-end")}>
        <button
          type="button"
          onClick={() => writeCollapsed(!collapsed)}
          aria-label={collapsed ? t("expand") : t("collapse")}
          className="text-muted-foreground hover:bg-secondary hover:text-foreground flex size-10 items-center justify-center rounded-md"
        >
          <ToggleIcon aria-hidden className="size-[18px]" />
        </button>
      </div>
    </aside>
  );
}
