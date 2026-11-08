import { useTranslations } from "next-intl";
import { VALUE_KEYS } from "@/config/values";

export function Values() {
  const t = useTranslations("Values");

  return (
    <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {VALUE_KEYS.map((key) => (
        <div key={key} className="bg-card rounded-lg border p-[18px]">
          <dt className="font-heading text-primary mb-1.5 text-base font-bold">
            {t(`${key}.title`)}
          </dt>
          <dd className="text-muted-foreground text-[13.5px]">{t(`${key}.description`)}</dd>
        </div>
      ))}
    </dl>
  );
}
