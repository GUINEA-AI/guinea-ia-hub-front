"use client";

import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useActionState, useState } from "react";
import { buttonLinkVariants } from "@/components/common/button-link";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { login, type LoginState } from "./actions";
import { NEXT_PARAM } from "./paths";

const ERROR_ID = "login-error";
const INITIAL_STATE: LoginState = {};
const LABEL_CLASS = "text-xs font-semibold tracking-[0.12em] uppercase";

type LoginFormProps = {
  /** La page demandée avant la connexion (`?suite=`), vérifiée par l'action. */
  next?: string;
  /** L'API a refusé la session précédente (`?session=expiree`). */
  sessionEnded?: boolean;
};

export function LoginForm({ next, sessionEnded = false }: Readonly<LoginFormProps>) {
  const t = useTranslations("Admin.auth");
  const [state, action, pending] = useActionState(login.bind(null, useLocale()), INITIAL_STATE);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const invalid = state.error !== undefined;
  const fieldProps = {
    required: true,
    className: "bg-card h-10 px-3",
    "aria-invalid": invalid || undefined,
    "aria-describedby": invalid ? ERROR_ID : undefined,
  };
  const EyeToggleIcon = passwordVisible ? EyeOffIcon : EyeIcon;

  return (
    <form action={action} className="flex flex-col gap-6">
      {next && <input type="hidden" name={NEXT_PARAM} value={next} />}
      {sessionEnded && !invalid && (
        <p role="status" className="border-primary border-l-2 pl-3 text-sm">
          {t("sessionEnded")}
        </p>
      )}
      <FieldGroup className="gap-5">
        <Field data-invalid={invalid || undefined}>
          <FieldLabel htmlFor="email" className={LABEL_CLASS}>
            {t("email")}
          </FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            placeholder={t("emailPlaceholder")}
            defaultValue={state.email}
            {...fieldProps}
          />
        </Field>
        <Field data-invalid={invalid || undefined}>
          <FieldLabel htmlFor="password" className={LABEL_CLASS}>
            {t("password")}
          </FieldLabel>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={passwordVisible ? "text" : "password"}
              autoComplete="current-password"
              {...fieldProps}
              className={cn(fieldProps.className, "pr-11")}
            />
            <button
              type="button"
              aria-label={t("showPassword")}
              aria-pressed={passwordVisible}
              aria-controls="password"
              onClick={() => setPasswordVisible(!passwordVisible)}
              className="text-muted-foreground hover:text-foreground absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-lg"
            >
              <EyeToggleIcon aria-hidden className="size-[18px]" />
            </button>
          </div>
        </Field>
        {state.error && <FieldError id={ERROR_ID}>{t(`errors.${state.error}`)}</FieldError>}
      </FieldGroup>
      <button
        type="submit"
        disabled={pending}
        className={cn(buttonLinkVariants(), "h-10 w-full rounded-full")}
      >
        {pending ? t("submitting") : t("submit")}
      </button>
    </form>
  );
}
