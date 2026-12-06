import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AdminSkeleton } from "@/components/layout/admin-shell";
import { requireUser } from "@/core/auth/dal";
import { Dashboard } from "@/features/dashboard/dashboard";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Admin.dashboard");
  return { title: t("title") };
}

async function DashboardContent() {
  return <Dashboard user={await requireUser()} />;
}

// La session est lue à la requête : derrière Suspense, pour une navigation instantanée.
export default function DashboardPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
