import { AssistantSlot } from "./assistant-slot";
import { FlagStrip } from "./flag-strip";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { MAIN_CONTENT_ID, SkipLink } from "./skip-link";

/** Habillage du site public. Partagé par le layout (public) et la page 404, rendue hors de ce layout. */
export function PublicShell({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <SkipLink />
      <FlagStrip />
      <SiteHeader />
      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <SiteFooter />
      <AssistantSlot />
    </>
  );
}
