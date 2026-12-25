import "server-only";
import type { z } from "zod";
import { adminAction, type ActionState, type AdminActionContext } from "@/core/auth/admin-action";
import type { Permission } from "@/core/auth/user";
import { invalidForm } from "@/core/form/invalid-form";

type FormActionOptions<Schema extends z.ZodType> = {
  locale: string;
  permission: Permission;
  schema: Schema;
  /** Valeurs envoyées par le formulaire : revalidées ici, l'action est un point d'entrée public. */
  values: unknown;
  /** Espace des messages d'erreur de la ressource (`Admin.site.errors`). */
  errorsNamespace: string;
  run: (input: z.output<Schema>, context: AdminActionContext) => Promise<ActionState>;
};

/**
 * Socle des Server Actions d'un formulaire du back-office : session et permission revérifiées
 * (`adminAction`), valeurs revalidées avec le schéma du formulaire, erreurs renvoyées sous les
 * champs. `run` ne reçoit que des valeurs valides, au format de l'API.
 */
export async function formAction<Schema extends z.ZodType>({
  locale,
  permission,
  schema,
  values,
  errorsNamespace,
  run,
}: FormActionOptions<Schema>): Promise<ActionState> {
  return adminAction(locale, permission, async (context) => {
    const input = schema.safeParse(values);
    if (!input.success) return invalidForm(input.error, context.locale, errorsNamespace);
    return run(input.data, context);
  });
}
