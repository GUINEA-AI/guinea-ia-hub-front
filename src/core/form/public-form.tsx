"use client";

import { CircleCheckIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import {
  FormProvider,
  type DefaultValues,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import type { z } from "zod";
import { buttonLinkVariants } from "@/components/common/button-link";
import { cn } from "@/lib/utils";
import type { ActionState } from "./action-state";
import { Captcha } from "./captcha";
import { FormErrorsContext } from "./form-field";
import { showServerErrors, useSchemaForm } from "./use-schema-form";

type PublicFormProps<Values extends FieldValues> = {
  /** Même schéma que la Server Action, qui revalide les valeurs. */
  schema: z.ZodType;
  defaultValues: DefaultValues<Values>;
  /** Appelle la Server Action. */
  action: (values: Values) => Promise<ActionState>;
  /** Espace des messages d'erreur du formulaire, par exemple `Join.errors`. */
  errorsNamespace: string;
  submitLabel?: string;
  children: ReactNode;
};

/** Message de confirmation, à la place du formulaire. Le focus y va pour qu'il soit annoncé. */
function Success({ message, onReset }: Readonly<{ message: string; onReset: () => void }>) {
  const t = useTranslations("Forms");
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  return (
    <div className="bg-card flex flex-col items-center gap-3 rounded-lg border px-6 py-12 text-center">
      <span className="bg-accent text-primary flex size-12 items-center justify-center rounded-full">
        <CircleCheckIcon aria-hidden className="size-6" />
      </span>
      <h2 ref={heading} tabIndex={-1} className="text-xl font-bold outline-none">
        {t("successTitle")}
      </h2>
      <p className="text-muted-foreground max-w-md">{message}</p>
      <button
        type="button"
        onClick={onReset}
        className="text-primary mt-2 text-sm font-semibold underline underline-offset-4 hover:no-underline"
      >
        {t("sendAnother")}
      </button>
    </div>
  );
}

/**
 * Socle des formulaires publics (adhésion, contact, partenariat, inscription) : validation dans le
 * navigateur avec le schéma du serveur, champ piège hors écran, captcha s'il est configuré, erreurs
 * du serveur sous leur champ, puis message de confirmation.
 */
export function PublicForm<Values extends FieldValues>({
  schema,
  defaultValues,
  action,
  errorsNamespace,
  submitLabel,
  children,
}: Readonly<PublicFormProps<Values>>) {
  const t = useTranslations("Forms");
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionState>({});
  // Un jeton de captcha ne sert qu'une fois : nouveau widget après chaque envoi refusé.
  const [attempt, setAttempt] = useState(0);
  const form = useSchemaForm<Values>(schema, defaultValues);

  const submit = form.handleSubmit(
    (values) =>
      startTransition(async () => {
        const state = await action(values);
        setResult(state);
        if (state.ok) return;
        setAttempt((count) => count + 1);
        form.setValue("captchaToken" as FieldPath<Values>, "" as never);
        showServerErrors(form, state.fieldErrors);
      }),
    () => setResult({ ok: false, message: t("invalid") }),
  );

  if (result.ok && result.message) {
    return (
      <Success
        message={result.message}
        onReset={() => {
          form.reset(defaultValues);
          setResult({});
        }}
      />
    );
  }

  return (
    <FormErrorsContext value={errorsNamespace}>
      <FormProvider {...form}>
        <form onSubmit={submit} noValidate className="flex flex-col gap-6">
          <p className="text-muted-foreground text-sm">{t("requiredNote")}</p>
          {children}
          {/* Champ piège : hors écran et hors tabulation, un humain ne le voit pas. */}
          <div aria-hidden className="absolute -left-[10000px] h-px w-px overflow-hidden">
            <label htmlFor="website">Site web</label>
            <input
              id="website"
              tabIndex={-1}
              autoComplete="off"
              {...form.register("website" as FieldPath<Values>)}
            />
          </div>
          <Captcha
            key={attempt}
            onToken={(token) => form.setValue("captchaToken" as FieldPath<Values>, token as never)}
          />
          {/* Toujours présente, même vide, pour que les lecteurs d'écran annoncent chaque message. */}
          <div role="alert">
            {result.message && (
              <p className="border-destructive text-destructive border-l-2 pl-3 text-sm">
                {result.message}
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={pending}
            className={cn(buttonLinkVariants(), "self-start rounded-lg")}
          >
            {pending ? t("sending") : (submitLabel ?? t("send"))}
          </button>
        </form>
      </FormProvider>
    </FormErrorsContext>
  );
}
