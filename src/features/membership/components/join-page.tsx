import { BookOpenIcon, RocketIcon, UsersIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";
import { loadChoices } from "@/core/meta/choices";
import { JoinForm } from "./join-form";

const WHY = [
  { key: "learn", icon: BookOpenIcon },
  { key: "network", icon: UsersIcon },
  { key: "projects", icon: RocketIcon },
] as const;

/** Ce qu'apporte l'adhésion, à côté du formulaire. */
export function JoinBenefits() {
  const t = useTranslations("Join");

  return (
    <aside className="bg-card flex flex-col gap-5 rounded-lg border p-6">
      <h2 className="text-lg font-bold">{t("whyTitle")}</h2>
      <ul className="flex flex-col gap-4">
        {WHY.map(({ key, icon: Icon }) => (
          <li key={key} className="flex gap-3 text-sm leading-relaxed">
            <Icon aria-hidden className="text-primary mt-0.5 size-5 shrink-0" />
            {t(`why.${key}`)}
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground border-t pt-4 text-[13px]">{t("privacy")}</p>
    </aside>
  );
}

/** Le formulaire, avec les listes du backend. À envelopper dans un Suspense. */
export async function JoinFormLoader() {
  return <JoinForm choices={await loadChoices("membership")} />;
}

export function JoinFormSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-6">
      <Skeleton className="h-10" />
      <Skeleton className="h-10" />
      <Skeleton className="h-10" />
      <Skeleton className="h-32" />
    </div>
  );
}
