"use server";

import { refresh, updateTag } from "next/cache";
import type { Locale } from "next-intl";
import type { z } from "zod";
import { getTranslations } from "next-intl/server";
import { adminRoutes } from "@/config/navigation";
import { formAction } from "@/core/admin/form/form-action";
import { adminAction, type ActionState, type AdminActionContext } from "@/core/auth/admin-action";
import { SITE_CACHE_TAG } from "@/core/site/api";
import { redirect } from "@/i18n/navigation";
import { ABOUT_CACHE_TAG, KEY_FIGURES_CACHE_TAG } from "../api";
import {
  createKeyFigure,
  createTeamMember,
  deleteKeyFigure,
  deleteTeamMember,
  updateAboutSection,
  updateKeyFigure,
  updateSettings,
  updateTeamMember,
} from "./api";
import {
  aboutSectionInputSchema,
  keyFigureInputSchema,
  settingsInputSchema,
  teamMemberInputSchema,
  type AboutSectionFormValues,
  type KeyFigureFormValues,
  type SettingsFormValues,
  type TeamMemberFormValues,
} from "./schema";

// Server Actions du back-office À propos et site. Chacune revérifie la session et `site:manage`
// (`adminAction`), revalide le formulaire, puis vide le cache des pages publiques concernées.

const ERRORS = "Admin.site.errors";

async function saved(locale: Locale): Promise<ActionState> {
  const t = await getTranslations({ locale, namespace: "Admin.feedback" });
  return { ok: true, message: t("saved") };
}

/** Formulaire du back-office À propos et site : `site:manage`, messages de `Admin.site.errors`. */
function siteForm<Schema extends z.ZodType>(
  locale: string,
  schema: Schema,
  values: unknown,
  run: (input: z.output<Schema>, context: AdminActionContext) => Promise<ActionState>,
) {
  return formAction({
    locale,
    permission: "site:manage",
    schema,
    values,
    errorsNamespace: ERRORS,
    run,
  });
}

export async function updateSettingsAction(
  locale: string,
  { values }: { values: SettingsFormValues },
): Promise<ActionState> {
  return siteForm(locale, settingsInputSchema, values, async (input, context) => {
    await updateSettings(input);
    updateTag(SITE_CACHE_TAG);
    return saved(context.locale);
  });
}

export async function updateAboutSectionAction(
  locale: string,
  { values }: { values: AboutSectionFormValues },
): Promise<ActionState> {
  return siteForm(locale, aboutSectionInputSchema, values, async ({ key, ...changes }, context) => {
    await updateAboutSection(key, changes);
    updateTag(ABOUT_CACHE_TAG);
    return saved(context.locale);
  });
}

/** Crée le membre, puis revient à la liste de l'équipe. */
export async function createTeamMemberAction(
  locale: string,
  { values }: { values: TeamMemberFormValues },
): Promise<ActionState> {
  return siteForm(locale, teamMemberInputSchema, values, async (input, context) => {
    await createTeamMember(input);
    updateTag(ABOUT_CACHE_TAG);
    return redirect({ href: adminRoutes.team, locale: context.locale });
  });
}

export async function updateTeamMemberAction(
  locale: string,
  id: string,
  { values }: { values: TeamMemberFormValues },
): Promise<ActionState> {
  return siteForm(locale, teamMemberInputSchema, values, async (input, context) => {
    await updateTeamMember(id, input);
    updateTag(ABOUT_CACHE_TAG);
    return saved(context.locale);
  });
}

export async function deleteTeamMemberAction(locale: string, id: string): Promise<ActionState> {
  return adminAction(locale, "site:manage", async (context) => {
    await deleteTeamMember(id);
    updateTag(ABOUT_CACHE_TAG);
    return redirect({ href: adminRoutes.team, locale: context.locale });
  });
}

/** Crée (sans `id`) ou modifie un chiffre clé. */
export async function saveKeyFigureAction(
  locale: string,
  id: number | null,
  { values }: { values: KeyFigureFormValues },
): Promise<ActionState> {
  return siteForm(locale, keyFigureInputSchema, values, async (input, context) => {
    if (id === null) await createKeyFigure(input);
    else await updateKeyFigure(id, input);
    updateTag(KEY_FIGURES_CACHE_TAG);
    // La liste de la page change (nouveau chiffre, ordre) : elle est relue.
    refresh();
    return saved(context.locale);
  });
}

export async function deleteKeyFigureAction(locale: string, id: number): Promise<ActionState> {
  return adminAction(locale, "site:manage", async (context) => {
    const t = await getTranslations({ locale: context.locale, namespace: "Admin.feedback" });
    await deleteKeyFigure(id);
    updateTag(KEY_FIGURES_CACHE_TAG);
    refresh();
    return { ok: true, message: t("deleted") };
  });
}
