import { MailIcon, MapPinIcon, PhoneIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";
import { loadChoices } from "@/core/meta/choices";
import { loadSiteSettings } from "@/core/site/api";
import type { SiteSettings } from "@/core/site/schema";
import { Link } from "@/i18n/navigation";
import { ContactForm, PartnershipForm } from "./contact-forms";

export type ContactRequest = "contact" | "partnership";

const PARTNERSHIP_PARAM = "partenariat";

/** `?demande=partenariat` ouvre le formulaire de partenariat ; tout le reste, celui de contact. */
export function parseContactRequest(
  searchParams: Readonly<Record<string, string | string[] | undefined>>,
): ContactRequest {
  return searchParams.demande === PARTNERSHIP_PARAM ? "partnership" : "contact";
}

export const contactHref = (request: ContactRequest) =>
  request === "partnership" ? `/contact?demande=${PARTNERSHIP_PARAM}` : "/contact";

const TAB =
  "text-muted-foreground hover:text-foreground aria-[current=page]:text-primary after:bg-primary relative inline-flex min-h-11 items-center text-[15px] font-semibold after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:opacity-0 aria-[current=page]:after:opacity-100";

/** Choix du formulaire : des liens, pour que chacun ait son URL (« Proposer un partenariat »). */
function RequestTabs({ active }: Readonly<{ active: ContactRequest }>) {
  const t = useTranslations("Contact");

  return (
    <nav aria-label={t("tabs.label")} className="mb-8">
      <ul className="flex gap-6 border-b">
        {(["contact", "partnership"] as const).map((request) => (
          <li key={request}>
            <Link
              href={contactHref(request)}
              aria-current={request === active ? "page" : undefined}
              scroll={false}
              className={TAB}
            >
              {t(`tabs.${request}`)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

type ContactFormsProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** Onglets et formulaire choisi. À envelopper dans un Suspense : il lit l'URL et l'API. */
export async function ContactForms({ searchParams }: Readonly<ContactFormsProps>) {
  const [request, choices] = await Promise.all([
    searchParams.then(parseContactRequest),
    loadChoices("contact"),
  ]);

  return (
    <>
      <RequestTabs active={request} />
      {request === "partnership" ? (
        <PartnershipForm choices={choices} />
      ) : (
        <ContactForm choices={choices} />
      )}
    </>
  );
}

export function ContactFormsSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-6">
      <Skeleton className="h-11 w-72" />
      <Skeleton className="h-10" />
      <Skeleton className="h-10" />
      <Skeleton className="h-40" />
    </div>
  );
}

/** Coordonnées de Guinea AI, réglées dans le back-office (paramètres du site). */
export function ContactDetails({ settings }: Readonly<{ settings: SiteSettings }>) {
  const t = useTranslations("Contact");
  const rows = [
    { icon: MailIcon, value: settings.contactEmail, href: `mailto:${settings.contactEmail}` },
    settings.contactPhone && {
      icon: PhoneIcon,
      value: settings.contactPhone,
      href: `tel:${settings.contactPhone.replaceAll(" ", "")}`,
    },
    settings.address && { icon: MapPinIcon, value: settings.address },
  ].filter(Boolean) as { icon: typeof MailIcon; value: string; href?: string }[];

  return (
    <aside className="bg-card flex flex-col gap-4 rounded-lg border p-6">
      <h2 className="text-lg font-bold">{t("detailsTitle")}</h2>
      <ul className="flex flex-col gap-3 text-sm">
        {rows.map(({ icon: Icon, value, href }) => (
          <li key={value} className="flex items-start gap-3">
            <Icon aria-hidden className="text-primary mt-0.5 size-4 shrink-0" />
            {href ? (
              <a href={href} className="hover:text-primary underline-offset-4 hover:underline">
                {value}
              </a>
            ) : (
              value
            )}
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground border-t pt-4 text-[13px]">{t("responseTime")}</p>
    </aside>
  );
}

/** Coordonnées chargées depuis l'API, avec un repli si elle ne répond pas. */
export async function ContactDetailsLoader() {
  return <ContactDetails settings={await loadSiteSettings()} />;
}
