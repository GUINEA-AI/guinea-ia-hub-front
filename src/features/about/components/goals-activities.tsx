import { useTranslations } from "next-intl";
import { Panel } from "./panel";

const GOALS = ["train", "projects", "regions", "languages"] as const;
const ACTIVITIES = ["workshops", "hackathons", "support", "outreach"] as const;

function ListPanel({ title, items }: Readonly<{ title: string; items: readonly string[] }>) {
  return (
    <Panel>
      <h2 className="mb-3 text-base font-bold">{title}</h2>
      <ul className="text-muted-foreground list-disc pl-[18px] leading-[1.9]">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </Panel>
  );
}

export function GoalsActivities() {
  const t = useTranslations("About");

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <ListPanel title={t("goals.title")} items={GOALS.map((key) => t(`goals.items.${key}`))} />
      <ListPanel
        title={t("activities.title")}
        items={ACTIVITIES.map((key) => t(`activities.items.${key}`))}
      />
    </div>
  );
}
