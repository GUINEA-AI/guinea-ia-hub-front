import { ExternalLinkIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { buttonLinkVariants } from "@/components/common/button-link";
import { cn } from "@/lib/utils";
import type { Event } from "../schema";
import { REGISTRATION_ANCHOR } from "../registration/schema";

type RegistrationActionProps = {
  event: Pick<
    Event,
    "isPast" | "canRegister" | "registrationMode" | "registrationUrl" | "remainingPlaces"
  >;
};

// Le backend décide si l'on peut s'inscrire (`canRegister`) et comment (`registrationMode`).
// Lien externe : le formulaire de l'organisateur. Formulaire interne : un lien vers le formulaire,
// sous la présentation. Sans bouton actif, un texte plutôt qu'un bouton désactivé, mal annoncé
// par les lecteurs d'écran.
export function RegistrationAction({ event }: Readonly<RegistrationActionProps>) {
  const t = useTranslations();

  if (event.isPast) return <p className="font-semibold">{t("Events.registration.ended")}</p>;
  if (event.registrationMode === "none") {
    return <p className="text-muted-foreground">{t("Events.registration.none")}</p>;
  }
  if (event.remainingPlaces === 0) {
    return <p className="font-semibold">{t("Events.registration.full")}</p>;
  }
  if (event.canRegister && event.registrationMode === "internal") {
    return (
      <a
        href={`#${REGISTRATION_ANCHOR}`}
        className={cn(buttonLinkVariants({ variant: "primary" }), "w-full")}
      >
        {t("Events.register")}
      </a>
    );
  }
  if (!event.canRegister || !event.registrationUrl) {
    return <p className="text-muted-foreground">{t("Events.registration.soon")}</p>;
  }
  return (
    <a
      href={event.registrationUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(buttonLinkVariants({ variant: "primary" }), "w-full")}
    >
      {/* Nom complet en un seul nœud : sinon le nom accessible colle les deux textes. */}
      <span className="sr-only">
        {t("Events.register")} {t("Common.newTab")}
      </span>
      <span aria-hidden>{t("Events.register")}</span>
      <ExternalLinkIcon aria-hidden />
    </a>
  );
}
