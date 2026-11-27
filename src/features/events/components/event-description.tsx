// Le format riche de `description` (Markdown ou HTML assaini) n'est pas encore tranché avec le backend.
// En attendant, texte brut : une ligne vide sépare deux paragraphes.
// Le composant passera dans components/common/ en S5, avec l'article d'actualité (règle n° 3).
const PARAGRAPH_BREAK = /\n[\t ]*\n/;

export function toParagraphs(text: string): string[] {
  return text
    .replaceAll("\r\n", "\n")
    .split(PARAGRAPH_BREAK)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export function EventDescription({ text }: Readonly<{ text: string }>) {
  return (
    <div className="flex flex-col gap-4">
      {toParagraphs(text).map((paragraph, index) => (
        <p key={`paragraph-${index}`}>{paragraph}</p>
      ))}
    </div>
  );
}
