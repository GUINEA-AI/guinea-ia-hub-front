import { ExternalLinkIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { buttonLinkVariants } from "@/components/common/button-link";
import { cn } from "@/lib/utils";

type RegistrationActionProps = { isPast: boolean; registrationUrl: string | null };

// En Phase 1, l'inscription se fait sur le formulaire de l'organisateur (registrationUrl).
// Sans lien, un texte plutôt qu'un bouton désactivé, mal annoncé par les lecteurs d'écran.
export function RegistrationAction({ isPast, registrationUrl }: Readonly<RegistrationActionProps>) {
  const t = useTranslations();

  if (isPast) return <p className="font-semibold">{t("Events.registration.ended")}</p>;
  if (!registrationUrl) {
    return <p className="text-muted-foreground">{t("Events.registration.soon")}</p>;
  }
  return (
    <a
      href={registrationUrl}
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
