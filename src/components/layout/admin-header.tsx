import { LogOutIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { ButtonLink } from "@/components/common/button-link";
import { Button } from "@/components/ui/button";
import { logout } from "@/core/auth/actions";
import type { CurrentUser } from "@/core/auth/user";
import { Logo } from "./logo";
import { MobileNav, type NavEntry } from "./mobile-nav";
import { ThemeToggle } from "./theme-toggle";

type AdminHeaderProps = {
  user: Pick<CurrentUser, "fullName" | "role">;
  items: readonly NavEntry[];
};

export function AdminHeader({ user, items }: Readonly<AdminHeaderProps>) {
  const t = useTranslations("Admin");

  return (
    <header className="bg-card/95 sticky top-0 z-40 flex h-[68px] items-center gap-3 border-b px-5 backdrop-blur-md lg:px-8">
      <MobileNav items={items} label={t("nav.label")} />
      <Logo className="h-9 lg:hidden" />
      <div className="ml-auto flex items-center gap-2">
        <p className="mr-2 hidden text-right text-sm leading-tight md:block">
          <span className="sr-only">{t("header.account")} : </span>
          <span className="font-semibold">{user.fullName}</span>
          <span className="text-muted-foreground block">{user.role}</span>
        </p>
        <ButtonLink href="/" variant="outline" size="sm" className="hidden sm:inline-flex">
          {t("header.viewSite")}
        </ButtonLink>
        <ThemeToggle />
        <form action={logout.bind(null, useLocale())}>
          <Button type="submit" variant="outline" className="h-10 gap-2 px-3">
            <LogOutIcon aria-hidden />
            <span className="sr-only sm:not-sr-only">{t("auth.logout")}</span>
          </Button>
        </form>
      </div>
    </header>
  );
}
