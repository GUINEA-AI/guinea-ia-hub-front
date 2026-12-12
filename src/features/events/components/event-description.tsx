// Présentation de l'événement : HTML déjà nettoyé par le backend (nh3, liste blanche de balises),
// affiché tel quel. Styles des balises courantes de l'éditeur riche du back-office.
// Le composant passera dans components/common/ en S5, avec l'article d'actualité (règle n° 3).
const RICH_TEXT = [
  "flex flex-col gap-4",
  "[&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2",
  "[&_strong]:text-foreground [&_strong]:font-semibold",
  "[&_ul]:list-disc [&_ul]:pl-[18px] [&_ol]:list-decimal [&_ol]:pl-[18px] [&_li]:leading-[1.9]",
  // h2 et h3 : « Titre de section » et « Sous-titre » de l'éditeur, sous le titre « Présentation ».
  "[&_h2]:text-foreground [&_h2]:mt-2 [&_h2]:text-lg [&_h2]:font-bold",
  "[&_h3]:text-foreground [&_h3]:font-bold",
].join(" ");

export function EventDescription({ html }: Readonly<{ html: string }>) {
  return <div className={RICH_TEXT} dangerouslySetInnerHTML={{ __html: html }} />;
}
