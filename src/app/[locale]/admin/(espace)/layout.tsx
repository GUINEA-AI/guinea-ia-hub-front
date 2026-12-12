import { Suspense } from "react";
import { AdminShell, AdminSkeleton } from "@/components/layout/admin-shell";
import { requireUser } from "@/core/auth/dal";

// La session est lue à la requête : l'habillage arrive derrière Suspense (Cache Components).
// Le layout ne protège pas seul ses pages (il n'est pas rejoué à chaque navigation) : chaque page
// et chaque Server Action revérifie la session et ses droits.
async function Shell({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await requireUser();
  return <AdminShell user={user}>{children}</AdminShell>;
}

export default function AdminSpaceLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <Suspense
      fallback={
        <div className="p-8">
          <AdminSkeleton />
        </div>
      }
    >
      <Shell>{children}</Shell>
    </Suspense>
  );
}
