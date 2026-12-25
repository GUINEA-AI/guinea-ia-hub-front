import { ArrowLeftIcon } from "lucide-react";
import type { ReactNode } from "react";
import type { ActionState } from "@/core/auth/admin-action";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export const ADMIN_LINK =
  "text-primary inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline";

type AdminPageHeaderProps = {
  title: string;
  description?: string;
  /** Lien de retour au-dessus du titre (« Toute l'équipe »). */
  back?: { href: string; label: string };
  /** Bouton à droite du titre (« Nouveau membre »). */
  action?: ReactNode;
};

/** En-tête d'une page du back-office : retour, titre, description et action principale. */
export function AdminPageHeader({
  title,
  description,
  back,
  action,
}: Readonly<AdminPageHeaderProps>) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex flex-col gap-3">
        {back && (
          <Link href={back.href} className={cn(ADMIN_LINK, "self-start")}>
            <ArrowLeftIcon aria-hidden className="size-4" />
            {back.label}
          </Link>
        )}
        <h1 className="text-[28px] leading-tight font-extrabold break-words">{title}</h1>
        {description && <p className="text-muted-foreground max-w-[640px]">{description}</p>}
      </div>
      {action && <div className="shrink-0 self-start">{action}</div>}
    </div>
  );
}

/**
 * Message du dernier envoi. La région reste présente, même vide, pour que les lecteurs d'écran
 * annoncent chaque nouveau message.
 */
export function AdminFeedback({
  state,
  className,
}: Readonly<{ state: ActionState; className?: string }>) {
  return (
    <div role="status" className={className}>
      {state.message && (
        <p
          className={cn(
            "border-l-2 pl-3 text-sm",
            state.ok === false ? "border-destructive text-destructive" : "border-primary",
          )}
        >
          {state.message}
        </p>
      )}
    </div>
  );
}
