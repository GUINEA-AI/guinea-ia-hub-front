import { useTranslations } from "next-intl";
import { Container } from "@/components/common/container";
import { Eyebrow } from "@/components/common/eyebrow";

export default function HomePage() {
  const t = useTranslations("Home");

  return (
    <Container className="flex max-w-3xl flex-col gap-6 py-16">
      <Eyebrow>{t("eyebrow")}</Eyebrow>
      <h1 className="text-4xl font-extrabold tracking-tight text-balance">{t("title")}</h1>
      <p className="text-muted-foreground max-w-xl text-lg">{t("description")}</p>
    </Container>
  );
}
