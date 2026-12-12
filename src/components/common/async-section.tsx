import { Suspense } from "react";
import { SectionErrorBoundary, type SectionErrorVariant } from "./section-error";

type AsyncSectionProps = {
  /** Squelette affiché pendant le chargement. */
  fallback: React.ReactNode;
  /** Présentation en cas d'échec : encart (par défaut), une ligne, ou rien. */
  onError?: SectionErrorVariant;
  children: React.ReactNode;
};

/**
 * Toute partie de page qui charge des données : un squelette pendant le chargement, et une erreur
 * contenue dans la section. Une API en panne pour les actualités n'empêche plus d'afficher les
 * événements. À utiliser à la place d'un `<Suspense>` nu.
 */
export function AsyncSection({ fallback, onError = "block", children }: AsyncSectionProps) {
  return (
    <SectionErrorBoundary variant={onError}>
      <Suspense fallback={fallback}>{children}</Suspense>
    </SectionErrorBoundary>
  );
}
