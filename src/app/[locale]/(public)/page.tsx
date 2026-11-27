import Image from "next/image";
import { useTranslations } from "next-intl";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export default function HomePage() {
  const t = useTranslations("Home");

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-6 px-5 py-16">
      <div className="flex items-center justify-between">
        <Image src="/logo.svg" alt="" width={40} height={40} priority />
        <ThemeToggle />
      </div>
      <p className="text-primary font-mono text-xs tracking-widest uppercase">{t("eyebrow")}</p>
      <h1 className="text-4xl font-extrabold tracking-tight text-balance">{t("title")}</h1>
      <p className="text-muted-foreground max-w-xl text-lg">{t("description")}</p>
    </main>
  );
}
