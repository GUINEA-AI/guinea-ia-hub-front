import { useTranslations } from "next-intl";
import { VALUE_KEYS } from "@/config/values";

export function Values() {
  const t = useTranslations("Values");

  return (
    <dl className="grid gap-x-10 sm:grid-cols-2">
      {VALUE_KEYS.map((key) => (
        <div key={key} className="flex flex-col gap-1 border-t py-4">
          <dt className="font-bold">{t(`${key}.title`)}</dt>
          <dd className="text-muted-foreground">{t(`${key}.description`)}</dd>
        </div>
      ))}
    </dl>
  );
}
