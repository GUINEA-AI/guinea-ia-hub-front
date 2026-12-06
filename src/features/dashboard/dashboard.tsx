import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/common/button-link";
import { adminRoutes } from "@/config/navigation";
import { can, type CurrentUser } from "@/core/auth/user";

/** Tableau de bord, en attendant les statistiques du backend (P12) : bienvenue et raccourcis. */
export function Dashboard({ user }: Readonly<{ user: CurrentUser }>) {
  const t = useTranslations("Admin.dashboard");

  return (
    <>
      <h1 className="text-[28px] leading-tight font-extrabold">
        {t("greeting", { name: user.fullName })}
      </h1>
      <p className="text-muted-foreground mt-2 max-w-[640px]">{t("description")}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        {can(user, "events:write") && (
          <ButtonLink href={adminRoutes.newEvent}>{t("newEvent")}</ButtonLink>
        )}
        {can(user, "events:read") && (
          <ButtonLink href={adminRoutes.events} variant="outline">
            {t("viewEvents")}
          </ButtonLink>
        )}
      </div>
    </>
  );
}
