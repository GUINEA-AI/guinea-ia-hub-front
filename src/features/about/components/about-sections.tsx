import { isBlankHtml, RichText } from "@/components/common/rich-text";
import { cn } from "@/lib/utils";
import type { AboutSection, AboutSectionKey } from "../schema";

// Sections sur toute la largeur ; les autres vont par deux (vision et mission, objectifs et activités).
const WIDE: ReadonlySet<AboutSectionKey> = new Set(["qui-sommes-nous", "valeurs"]);

/**
 * Sections rédigées dans le back-office, dans leur ordre. Une section vide (pas encore rédigée)
 * n'est pas affichée.
 */
export function AboutSections({ sections }: Readonly<{ sections: readonly AboutSection[] }>) {
  const written = sections.filter((section) => !isBlankHtml(section.content));
  if (written.length === 0) return null;

  return (
    <div className="grid gap-x-10 gap-y-12 md:grid-cols-2">
      {written.map((section) => (
        <section key={section.key} className={cn(WIDE.has(section.key) && "md:col-span-2")}>
          <h2 className="mb-3 text-xl font-bold">{section.title}</h2>
          <RichText
            html={section.content}
            className="text-muted-foreground max-w-[760px] text-[16.5px] leading-[1.7]"
          />
        </section>
      ))}
    </div>
  );
}
