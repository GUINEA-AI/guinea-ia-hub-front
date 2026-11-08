import { useTranslations } from "next-intl";
import { Eyebrow } from "@/components/common/eyebrow";
import { Panel } from "./panel";

const BLOCKS = ["vision", "mission"] as const;

export function VisionMission() {
  const t = useTranslations("About");

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {BLOCKS.map((block) => (
        <Panel key={block}>
          <Eyebrow className="mb-2.5">{t(`${block}.eyebrow`)}</Eyebrow>
          <p className="text-muted-foreground text-[15.5px]">{t(`${block}.text`)}</p>
        </Panel>
      ))}
    </div>
  );
}
