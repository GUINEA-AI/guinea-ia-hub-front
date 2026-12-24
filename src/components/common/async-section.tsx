import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { SectionErrorBoundary, type SectionErrorVariant } from "./section-error";

type AsyncSectionProps = {
  /** Squelette affiché pendant le chargement. */
  fallback: ReactNode;
  /** Présentation en cas d'échec : encart (par défaut), une ligne, ou rien. */
  onError?: SectionErrorVariant;
  children: ReactNode;
};

/**
 * Le contenu est chargé à la demande de la page, jamais pendant le build : une API injoignable au
 * moment du déploiement ne fait plus échouer `next build`. Le reste de la page reste prérendu, et
 * les données gardent leur cache (`"use cache"`) d'une requête à l'autre.
 */
export async function AtRequest({ children }: Readonly<{ children: ReactNode }>) {
  await connection();
  return children;
}

/**
 * Toute partie de page qui charge des données : un squelette pendant le chargement, et une erreur
 * contenue dans la section. Une API en panne pour les actualités n'empêche plus d'afficher les
 * événements. À utiliser à la place d'un `<Suspense>` nu.
 */
export function AsyncSection({ fallback, onError = "block", children }: AsyncSectionProps) {
  return (
    <SectionErrorBoundary variant={onError}>
      <Suspense fallback={fallback}>
        <AtRequest>{children}</AtRequest>
      </Suspense>
    </SectionErrorBoundary>
  );
}
