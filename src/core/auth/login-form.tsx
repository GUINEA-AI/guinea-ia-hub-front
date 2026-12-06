"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState } from "react";
import { buttonLinkVariants } from "@/components/common/button-link";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { login, type LoginState } from "./actions";
import { NEXT_PARAM } from "./paths";

const ERROR_ID = "login-error";
const INITIAL_STATE: LoginState = {};

type LoginFormProps = {
  /** La page demandée avant la connexion (`?suite=`), vérifiée par l'action. */
  next?: string;
  /** L'API a refusé la session précédente (`?session=expiree`). */
  sessionEnded?: boolean;
};

export function LoginForm({ next, sessionEnded = false }: Readonly<LoginFormProps>) {
  const t = useTranslations("Admin.auth");
  const [state, action, pending] = useActionState(login.bind(null, useLocale()), INITIAL_STATE);
  const invalid = state.error !== undefined;
  const fieldProps = {
    required: true,
    className: "h-11",
    "aria-invalid": invalid || undefined,
    "aria-describedby": invalid ? ERROR_ID : undefined,
  };

  return (
    <form action={action} className="flex flex-col gap-6">
      {next && <input type="hidden" name={NEXT_PARAM} value={next} />}
      {sessionEnded && !invalid && (
        <p role="status" className="border-primary border-l-2 pl-3 text-sm">
          {t("sessionEnded")}
        </p>
      )}
      <FieldGroup>
        <Field data-invalid={invalid || undefined}>
          <FieldLabel htmlFor="email">{t("email")}</FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            defaultValue={state.email}
            {...fieldProps}
          />
        </Field>
        <Field data-invalid={invalid || undefined}>
          <FieldLabel htmlFor="password">{t("password")}</FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            {...fieldProps}
          />
        </Field>
        {state.error && <FieldError id={ERROR_ID}>{t(`errors.${state.error}`)}</FieldError>}
      </FieldGroup>
      <button type="submit" disabled={pending} className={cn(buttonLinkVariants(), "w-full")}>
        {pending ? t("submitting") : t("submit")}
      </button>
    </form>
  );
}
