import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/common/button-link";
import { Container } from "@/components/common/container";
import { getJoinItem, getNavItems } from "@/config/navigation";
import { Logo } from "./logo";
import { MobileNav, type NavEntry } from "./mobile-nav";
import { NavLink } from "./nav-link";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  const t = useTranslations();
  const items: NavEntry[] = getNavItems().map(({ href, labelKey }) => ({
    href,
    label: t(labelKey),
  }));
  const joinItem = getJoinItem();
  const join = joinItem && { href: joinItem.href, label: t(joinItem.labelKey) };

  return (
    <header className="bg-card/95 sticky top-0 z-40 border-b backdrop-blur-md">
      <Container className="flex h-[68px] items-center gap-5">
        <Logo />
        <nav aria-label={t("Nav.main")} className="ml-2 hidden gap-0.5 lg:flex">
          {items.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              className="text-muted-foreground hover:bg-secondary hover:text-foreground aria-[current=page]:bg-accent aria-[current=page]:text-primary rounded-md px-[11px] py-2 text-sm font-medium"
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          {join && (
            <ButtonLink href={join.href} className="hidden lg:inline-flex">
              {join.label}
            </ButtonLink>
          )}
          <MobileNav items={items} join={join} />
        </div>
      </Container>
    </header>
  );
}
