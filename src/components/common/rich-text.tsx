import { cn } from "@/lib/utils";

// Texte riche venu du backend : HTML déjà nettoyé (nh3, liste blanche de balises), affiché tel quel.
// Sert aux fiches événement, aux sections À propos et aux articles. Styles des balises courantes de
// l'éditeur riche du back-office.
const RICH_TEXT = [
  "flex flex-col gap-4",
  "[&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2",
  "[&_strong]:text-foreground [&_strong]:font-semibold",
  "[&_ul]:list-disc [&_ul]:pl-[18px] [&_ol]:list-decimal [&_ol]:pl-[18px] [&_li]:leading-[1.9]",
  // h2 et h3 : « Titre de section » et « Sous-titre » de l'éditeur, sous le titre « Présentation ».
  "[&_h2]:text-foreground [&_h2]:mt-2 [&_h2]:text-lg [&_h2]:font-bold",
  "[&_h3]:text-foreground [&_h3]:font-bold",
].join(" ");

export function RichText({ html, className }: Readonly<{ html: string; className?: string }>) {
  return <div className={cn(RICH_TEXT, className)} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Vrai si le HTML ne contient aucun texte (« », « <p></p> », « <p> </p> ») : section non remplie. */
export function isBlankHtml(html: string | null | undefined): boolean {
  // Le texte de chaque morceau qui suit un « < » commence après le « > » de sa balise.
  const text = (html ?? "")
    .split("<")
    .map((part, index) => (index === 0 ? part : part.slice(part.indexOf(">") + 1)))
    .join("");
  return text.replaceAll("&nbsp;", "").trim() === "";
}
