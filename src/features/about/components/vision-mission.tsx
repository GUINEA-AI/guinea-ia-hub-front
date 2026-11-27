import { useTranslations } from "next-intl";

const BLOCKS = ["vision", "mission"] as const;

export function VisionMission() {
  const t = useTranslations("About");

  return (
    <div className="grid gap-10 md:grid-cols-2">
      {BLOCKS.map((block) => (
        <div key={block}>
          <h2 className="mb-2.5 text-xl font-bold">{t(`${block}.title`)}</h2>
          <p className="text-muted-foreground text-[16.5px]">{t(`${block}.text`)}</p>
        </div>
      ))}
    </div>
  );
}
