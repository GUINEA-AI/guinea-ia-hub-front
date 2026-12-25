"use client";

import { ExternalLinkIcon, UsersIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import type { ActionState } from "@/core/auth/admin-action";
import type { Status } from "@/core/api/types";
import { Link } from "@/i18n/navigation";
import { formatDate, formatTime } from "@/lib/dates";
import { ADMIN_LINK, AdminFeedback, AdminPageHeader } from "../admin-page";
import type { ContentKind, StatusAction } from "./status";
import { StatusActions } from "./status-actions";
import { StatusBadge } from "./status-badge";

/** Contenu publiable, tel que la barre de statut le lit. */
export type PublishableContent = Readonly<{
  title: string;
  status: Status;
  publishedAt: string | null;
  updatedAt: string;
}>;

type StatusBarProps = {
  kind: ContentKind;
  item: PublishableContent;
  /** Page publique du contenu, ouverte dans un nouvel onglet quand il est publié. */
  publicHref: string;
  /** Lien de plus dans la barre de statut (les inscrits d'un événement). */
  extraLink?: { href: string; label: string };
  canWrite: boolean;
  canPublish: boolean;
  onChange: (action: StatusAction) => Promise<ActionState>;
  onDelete: () => Promise<ActionState | undefined>;
  onResult: (state: ActionState) => void;
};

/** Où en est le contenu : statut, dernière modification, page publique et actions. */
function StatusBar({ item, publicHref, extraLink, ...actions }: Readonly<StatusBarProps>) {
  const t = useTranslations("Admin.content");

  return (
    <div className="flex flex-col gap-4 border-y py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <StatusBadge status={item.status} />
        <p className="text-muted-foreground text-sm">
          {t("updatedAt", { date: formatDate(item.updatedAt), time: formatTime(item.updatedAt) })}
        </p>
        {item.status === "published" && (
          <Link
            href={publicHref}
            target="_blank"
            rel="noopener"
            aria-label={t("viewPublicLabel")}
            className={ADMIN_LINK}
          >
            <ExternalLinkIcon aria-hidden className="size-4" />
            {t("viewPublic")}
          </Link>
        )}
        {extraLink && (
          <Link href={extraLink.href} className={ADMIN_LINK}>
            <UsersIcon aria-hidden className="size-4" />
            {extraLink.label}
          </Link>
        )}
      </div>
      <StatusActions item={item} {...actions} />
    </div>
  );
}

type ContentEditorProps = Omit<StatusBarProps, "item" | "onResult"> & {
  /** Le contenu modifié ; absent sur la page de création. */
  item?: PublishableContent;
  back: { href: string; label: string };
  newTitle: string;
  newDescription: string;
  /** Le formulaire, qui reçoit de quoi afficher le résultat de chaque envoi. */
  children: (onResult: (state: ActionState) => void) => ReactNode;
};

/**
 * Page d'un contenu publiable du back-office (événement, article), nouveau ou existant : en-tête,
 * barre de statut, message du dernier envoi et formulaire.
 */
export function ContentEditor({
  item,
  back,
  newTitle,
  newDescription,
  children,
  ...statusBar
}: Readonly<ContentEditorProps>) {
  const [feedback, setFeedback] = useState<ActionState>({});

  return (
    // Largeur de lecture : des champs étirés sur tout l'écran se remplissent mal.
    <div className="flex max-w-[820px] flex-col">
      <AdminPageHeader
        title={item?.title ?? newTitle}
        description={item ? undefined : newDescription}
        back={back}
      />
      <div className="flex flex-col gap-6">
        {item && <StatusBar item={item} onResult={setFeedback} {...statusBar} />}
        <div>
          <AdminFeedback state={feedback} className="[&>p]:mb-6" />
          {children(setFeedback)}
        </div>
      </div>
    </div>
  );
}
