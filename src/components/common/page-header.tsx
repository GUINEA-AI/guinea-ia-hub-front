import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Container } from "./container";
import { Eyebrow } from "./eyebrow";

export type Crumb = { label: string; href?: string };

type PageHeaderProps = {
  title: string;
  description?: string;
  eyebrow?: string;
  /** Après « Accueil », ajouté automatiquement. Le dernier élément est la page courante. */
  breadcrumbs: readonly Crumb[];
};

export function PageHeader({
  title,
  description,
  eyebrow,
  breadcrumbs,
}: Readonly<PageHeaderProps>) {
  const t = useTranslations("Common");
  const tNav = useTranslations("Nav");
  const crumbs: readonly Crumb[] = [{ label: tNav("home"), href: "/" }, ...breadcrumbs];

  return (
    <div className="bg-card border-b">
      <Container className="pt-11 pb-9">
        <nav aria-label={t("breadcrumb")} className="mb-3.5">
          <ol className="text-muted-foreground flex flex-wrap gap-1.5 text-[13px]">
            {crumbs.map((crumb, index) => {
              const isCurrent = index === crumbs.length - 1;
              return (
                <li key={crumb.label} className="flex gap-1.5">
                  {index > 0 && <span aria-hidden>/</span>}
                  {crumb.href && !isCurrent ? (
                    <Link href={crumb.href} className="text-muted-foreground hover:text-primary">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span aria-current={isCurrent ? "page" : undefined}>{crumb.label}</span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
        {eyebrow && <Eyebrow className="mb-2.5">{eyebrow}</Eyebrow>}
        <h1 className="text-[clamp(28px,4vw,40px)] leading-tight font-extrabold">{title}</h1>
        {description && (
          <p className="text-muted-foreground mt-3 max-w-[680px] text-[16.5px]">{description}</p>
        )}
      </Container>
    </div>
  );
}
