import { InboxIcon, type LucideIcon } from "lucide-react";
import { ButtonLink } from "./button-link";

type EmptyStateProps = {
  title: string;
  description?: string;
  icon?: LucideIcon;
  action?: { href: string; label: string };
  /** Action qui n'est pas un lien, par exemple un bouton « Réessayer ». */
  children?: React.ReactNode;
};

export function EmptyState({
  title,
  description,
  icon: Icon = InboxIcon,
  action,
  children,
}: Readonly<EmptyStateProps>) {
  return (
    <div className="border-line-strong bg-card flex flex-col items-center gap-3 rounded-lg border border-dashed px-6 py-12 text-center">
      <span className="bg-accent text-primary flex size-12 items-center justify-center rounded-full">
        <Icon aria-hidden className="size-6" />
      </span>
      <p className="font-heading text-lg font-bold">{title}</p>
      {description && <p className="text-muted-foreground max-w-[460px]">{description}</p>}
      {action && (
        <ButtonLink href={action.href} variant="outline" className="mt-2">
          {action.label}
        </ButtonLink>
      )}
      {children}
    </div>
  );
}
