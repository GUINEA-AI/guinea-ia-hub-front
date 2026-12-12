import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { AsyncSection } from "@/components/common/async-section";
import { AdminForbidden } from "@/components/layout/admin-forbidden";
import { AdminSkeleton } from "@/components/layout/admin-shell";
import { requirePermission } from "@/core/auth/dal";
import type { CurrentUser, Permission } from "@/core/auth/user";

/** Titre d'onglet d'une page du back-office, lu dans `namespace` (`Admin.site.team`). */
export function adminMetadata(namespace: string, key = "title") {
  return async (): Promise<Metadata> => {
    const t = await getTranslations(namespace as never);
    return { title: t(key as never) };
  };
}

type RenderContext<Props> = { user: CurrentUser; props: Props };

/** Contenu d'une page réservée : « Accès refusé » sans la permission, sinon le rendu de la page. */
export async function renderAdminRoute<Props>(
  permission: Permission,
  render: (context: RenderContext<Props>) => Promise<ReactNode>,
  props: Props,
): Promise<ReactNode> {
  const user = await requirePermission(permission);
  if (!user) return <AdminForbidden />;
  return render({ user, props });
}

/**
 * Page du back-office réservée à une permission. La session, l'URL et l'API sont lues à la requête,
 * derrière une section asynchrone (squelette, puis contenu ; erreur contenue dans la page) ; sans la
 * permission, « Accès refusé ». La page ne fournit que son contenu :
 *
 * `export default adminRoute("site:manage", async ({ user }) => <TeamList … />);`
 */
export function adminRoute<Props extends object = object>(
  permission: Permission,
  render: (context: RenderContext<Props>) => Promise<ReactNode>,
) {
  async function Content({ props }: Readonly<{ props: Props }>) {
    return renderAdminRoute(permission, render, props);
  }

  return function AdminRoutePage(props: Props) {
    return (
      <AsyncSection fallback={<AdminSkeleton />}>
        <Content props={props} />
      </AsyncSection>
    );
  };
}
