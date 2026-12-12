import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { LoginPage } from "@/core/auth/login-page";
import { LoginForm } from "@/core/auth/login-form";
import { NEXT_PARAM, SESSION_ENDED, SESSION_PARAM } from "@/core/auth/paths";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Admin.auth");
  return { title: t("title") };
}

async function LoginFormWithNext({
  searchParams,
}: Pick<PageProps<"/[locale]/admin/connexion">, "searchParams">) {
  const params = await searchParams;
  const next = params[NEXT_PARAM];
  return (
    <LoginForm
      next={typeof next === "string" ? next : undefined}
      sessionEnded={params[SESSION_PARAM] === SESSION_ENDED}
    />
  );
}

// Le formulaire fait partie du shell statique ; seuls la page de retour (`?suite=`) et l'avis de
// fin de session (`?session=expiree`) dépendent de l'URL.
// Déjà connecté, le proxy renvoie vers le back-office avant d'arriver ici.
export default function Page({ searchParams }: PageProps<"/[locale]/admin/connexion">) {
  return (
    <LoginPage>
      <Suspense fallback={<LoginForm />}>
        <LoginFormWithNext searchParams={searchParams} />
      </Suspense>
    </LoginPage>
  );
}
