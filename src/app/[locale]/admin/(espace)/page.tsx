import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { requireUser } from "@/core/auth/dal";
import { Dashboard } from "@/features/dashboard/dashboard";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Admin.dashboard");
  return { title: t("title") };
}

export default async function DashboardPage() {
  return <Dashboard user={await requireUser()} />;
}
