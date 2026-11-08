import { useTranslations } from "next-intl";

const GOALS = ["train", "projects", "regions", "languages"] as const;
const ACTIVITIES = ["workshops", "hackathons", "support", "outreach"] as const;

function TitledList({ title, items }: Readonly<{ title: string; items: readonly string[] }>) {
  return (
    <div>
      <h2 className="mb-3 text-xl font-bold">{title}</h2>
      <ul className="text-muted-foreground list-disc pl-[18px] leading-[1.9]">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export function GoalsActivities() {
  const t = useTranslations("About");

  return (
    <div className="grid gap-10 md:grid-cols-2">
      <TitledList title={t("goals.title")} items={GOALS.map((key) => t(`goals.items.${key}`))} />
      <TitledList
        title={t("activities.title")}
        items={ACTIVITIES.map((key) => t(`activities.items.${key}`))}
      />
    </div>
  );
}
