import { useTranslations } from "next-intl";
import { Container } from "@/components/common/container";
import { getFooterNav } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { Logo } from "./logo";

export function SiteFooter() {
  const t = useTranslations();

  return (
    <footer className="bg-card border-t">
      <Container>
        <div className="grid grid-cols-2 gap-8 pt-12 pb-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="col-span-2 md:col-span-1">
            <Logo className="w-fit" />
            <p className="text-muted-foreground mt-3 max-w-[320px] text-sm">{t("Footer.about")}</p>
          </div>
          {getFooterNav().map((group) => (
            <div key={group.titleKey}>
              <h2 className="text-muted-foreground mb-3 font-mono text-[13px] font-medium tracking-[0.08em] uppercase">
                {t(group.titleKey)}
              </h2>
              <ul>
                {group.items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-muted-foreground hover:text-primary block py-1 text-[14.5px]"
                    >
                      {t(item.labelKey)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="text-muted-foreground border-t py-[18px] text-[13px]">
          {t("Footer.copyright", { year: siteConfig.copyrightYear })}
        </p>
      </Container>
    </footer>
  );
}
