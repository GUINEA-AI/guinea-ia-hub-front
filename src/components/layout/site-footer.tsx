import { MailIcon, MapPinIcon, PhoneIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { AsyncSection } from "@/components/common/async-section";
import { Container } from "@/components/common/container";
import { getFooterNav } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { loadSiteSettings } from "@/core/site/api";
import { mockSiteSettings } from "@/core/site/mock";
import type { SiteSettings } from "@/core/site/schema";
import { Link } from "@/i18n/navigation";
import { Logo } from "./logo";
import { SocialLinks } from "./social-links";

const CONTACT_LINE = "text-muted-foreground flex items-start gap-2 py-1 text-[14.5px]";

/** Présentation, réseaux et coordonnées : saisis dans le back-office (paramètres du site). */
export function FooterIntro({ settings }: Readonly<{ settings: SiteSettings }>) {
  const t = useTranslations("Footer");
  const presentation = settings.shortPresentation.trim() || t("about");

  return (
    <div className="col-span-2 md:col-span-1">
      <Logo className="w-fit" />
      <p className="text-muted-foreground mt-3 max-w-[320px] text-sm">{presentation}</p>
      <SocialLinks links={settings.socialLinks} />
      <ul aria-label={t("details")} className="mt-6">
        <li>
          <a
            href={`mailto:${settings.contactEmail}`}
            className={`${CONTACT_LINE} hover:text-primary`}
          >
            <MailIcon aria-hidden className="mt-1 size-4 shrink-0" />
            {settings.contactEmail}
          </a>
        </li>
        {settings.contactPhone && (
          <li>
            <a
              href={`tel:${settings.contactPhone.replaceAll(" ", "")}`}
              className={`${CONTACT_LINE} hover:text-primary`}
            >
              <PhoneIcon aria-hidden className="mt-1 size-4 shrink-0" />
              {settings.contactPhone}
            </a>
          </li>
        )}
        {settings.address && (
          <li className={CONTACT_LINE}>
            <MapPinIcon aria-hidden className="mt-1 size-4 shrink-0" />
            {settings.address}
          </li>
        )}
      </ul>
    </div>
  );
}

export async function FooterIntroLoader() {
  return <FooterIntro settings={await loadSiteSettings()} />;
}

export function SiteFooter() {
  const t = useTranslations();

  return (
    <footer className="bg-card border-t">
      <Container>
        <div className="grid grid-cols-2 gap-8 pt-12 pb-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          {/* Les valeurs par défaut s'affichent pendant le chargement, sans saut de mise en page. */}
          <AsyncSection fallback={<FooterIntro settings={mockSiteSettings} />} onError="hidden">
            <FooterIntroLoader />
          </AsyncSection>
          {getFooterNav().map((group) => (
            <div key={group.titleKey}>
              <h2 className="mb-3 text-sm font-semibold">{t(group.titleKey)}</h2>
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
