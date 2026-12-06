"use client";

import { MenuIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { ButtonLink } from "@/components/common/button-link";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { NavLink } from "./nav-link";

export type NavEntry = { href: string; label: string; exact?: boolean };

type MobileNavProps = {
  items: readonly NavEntry[];
  join?: NavEntry;
  /** Nom accessible de la navigation ; « Navigation principale » par défaut. */
  label?: string;
};

export function MobileNav({ items, join, label }: Readonly<MobileNavProps>) {
  const t = useTranslations("Nav");
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="outline"
            size="icon-lg"
            className="size-10 lg:hidden"
            aria-label={t("openMenu")}
          />
        }
      >
        <MenuIcon aria-hidden />
      </SheetTrigger>
      <SheetContent showCloseButton={false} className="w-[min(340px,88vw)] gap-1 p-5">
        <div className="mb-3 flex items-center justify-between">
          <SheetTitle className="font-bold">{t("menu")}</SheetTitle>
          <SheetClose
            render={
              <Button
                variant="ghost"
                size="icon-lg"
                className="size-10"
                aria-label={t("closeMenu")}
              />
            }
          >
            <XIcon aria-hidden />
          </SheetClose>
        </div>
        <nav aria-label={label ?? t("main")} className="flex flex-col gap-1">
          {items.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              exact={item.exact}
              onClick={close}
              className="hover:bg-accent hover:text-primary aria-[current=page]:bg-accent aria-[current=page]:text-primary flex min-h-11 items-center rounded-lg px-2.5 font-medium"
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        {join && (
          <ButtonLink href={join.href} onClick={close} className="mt-4">
            {join.label}
          </ButtonLink>
        )}
      </SheetContent>
    </Sheet>
  );
}
