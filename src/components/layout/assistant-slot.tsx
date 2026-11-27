/**
 * Emplacement réservé au bouton flottant de l'assistant IA (Phase 2, maquette lignes 298 à 300).
 *
 * En Phase 2, le bouton se rend ici, en bas à droite, au-dessus du contenu (z-50, sous le menu
 * mobile). Il faudra alors ajouter une marge basse au footer sur mobile (`pb-20`) pour que le
 * bouton ne masque pas la dernière ligne.
 */
export function AssistantSlot() {
  return (
    <div
      id="assistant"
      className="fixed right-5 bottom-[calc(20px+env(safe-area-inset-bottom,0px))] z-50 empty:hidden"
    />
  );
}
