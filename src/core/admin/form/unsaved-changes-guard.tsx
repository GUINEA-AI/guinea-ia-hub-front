"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { ConfirmDialog } from "../confirm-dialog";

// Protège un formulaire modifié et pas encore enregistré :
// - recharger, fermer l'onglet ou suivre un lien vers un autre site : l'avertissement du navigateur
//   (`beforeunload`), le seul qu'il autorise ;
// - un lien interne (barre latérale, « Tous les événements »…) : Next change de page sans recharger,
//   le navigateur ne voit rien partir. Le clic est donc arrêté avant d'atteindre le lien, et une
//   confirmation propose de rester ou de quitter.
// Le bouton Retour du navigateur n'est pas couvert : Next ne permet pas de l'interrompre.

/**
 * Le lien d'un clic, s'il ferait quitter la page en restant sur le site et dans le même onglet.
 * Exclus : clics avec une touche (nouvel onglet), autres onglets, téléchargements, ancres de la même
 * page, liens d'un autre site (laissés à `beforeunload`) et liens dans l'éditeur riche, où cliquer
 * place le curseur.
 */
export function leavingLink(event: MouseEvent, here: URL): HTMLAnchorElement | null {
  if (event.defaultPrevented || event.button !== 0) return null;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
  if (!(link instanceof HTMLAnchorElement)) return null;
  if ((link.target && link.target !== "_self") || link.hasAttribute("download")) return null;
  if (link.closest("[contenteditable=true]")) return null;

  const url = new URL(link.getAttribute("href") ?? "", here);
  if (url.origin !== here.origin) return null;
  if (url.pathname === here.pathname && url.search === here.search) return null;
  return link;
}

export function UnsavedChangesGuard({ active }: Readonly<{ active: boolean }>) {
  const t = useTranslations("Admin.confirm");
  const [blocked, setBlocked] = useState<HTMLAnchorElement | null>(null);
  // Vrai une fois le départ confirmé : ni la garde ni `beforeunload` ne doivent plus le retenir.
  const leaving = useRef(false);

  useEffect(() => {
    if (!active) return;
    // Page gardée en mémoire par Next (Activity) puis réaffichée : la garde repart de zéro.
    leaving.current = false;

    const warn = (event: BeforeUnloadEvent) => {
      if (!leaving.current) event.preventDefault();
    };
    // Phase de capture sur le document : avant le gestionnaire du lien (Next) et sa navigation.
    const guard = (event: MouseEvent) => {
      if (leaving.current) return;
      const link = leavingLink(event, new URL(window.location.href));
      if (!link) return;
      event.preventDefault();
      event.stopPropagation();
      setBlocked(link);
    };

    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", guard, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", guard, true);
    };
  }, [active]);

  return (
    <ConfirmDialog
      open={blocked !== null}
      onOpenChange={(open) => {
        if (!open) setBlocked(null);
      }}
      title={t("leaveTitle")}
      description={t("leaveDescription")}
      confirmLabel={t("leaveConfirm")}
      cancelLabel={t("stay")}
      onConfirm={() => {
        leaving.current = true;
        // Le même lien, cliqué de nouveau : Next navigue comme d'habitude.
        blocked?.click();
      }}
      destructive
    />
  );
}
