import { ArrowRightIcon } from "lucide-react";
import { useId } from "react";
import { cn } from "@/lib/utils";
import { ButtonLink } from "./button-link";
import { Container } from "./container";
import { Eyebrow } from "./eyebrow";

type SectionHeaderProps = {
  title: string;
  eyebrow?: string;
  description?: string;
  /** Lien « Tout voir » à droite du titre. */
  action?: { href: string; label: string };
  id?: string;
};

export function SectionHeader({
  title,
  eyebrow,
  description,
  action,
  id,
}: Readonly<SectionHeaderProps>) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
      <div>
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h2 id={id} className="mt-1.5 text-[clamp(22px,3vw,30px)] leading-tight font-extrabold">
          {title}
        </h2>
        {description && <p className="text-muted-foreground mt-2 max-w-[600px]">{description}</p>}
      </div>
      {action && (
        <ButtonLink href={action.href} variant="ghost">
          {action.label}
          <ArrowRightIcon aria-hidden />
        </ButtonLink>
      )}
    </div>
  );
}

type SectionProps = Omit<SectionHeaderProps, "id"> & {
  /** Fond carte et bordures, pour alterner avec les sections voisines. */
  alt?: boolean;
  /** Sans conteneur ni marges, pour une section imbriquée dans une page déjà mise en page. */
  bare?: boolean;
  className?: string;
  children: React.ReactNode;
};

export function Section({
  alt = false,
  bare = false,
  className,
  children,
  ...header
}: Readonly<SectionProps>) {
  const headingId = useId();
  const content = (
    <>
      <SectionHeader id={headingId} {...header} />
      {children}
    </>
  );

  return (
    <section
      aria-labelledby={headingId}
      className={cn(!bare && "py-16", alt && "bg-card border-y", className)}
    >
      {bare ? content : <Container>{content}</Container>}
    </section>
  );
}
