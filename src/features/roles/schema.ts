import type { Messages } from "next-intl";
import { z } from "zod";
import { isoDateTimeSchema } from "@/core/api/types";

// Rôles et permissions (guinee-ia-back/app/schemas/common/role.py) : `users:manage`.

/** Clé d'un message d'erreur : sous `Admin.roles.errors`, ou commun (`Forms.errors`). */
export type RoleErrorKey =
  keyof Messages["Admin"]["roles"]["errors"] | keyof Messages["Forms"]["errors"];

/** Une permission du catalogue : `GET /api/v1/admin/permissions`. */
export const permissionSchema = z.object({
  code: z.string(),
  group: z.string(),
  label: z.string(),
  description: z.string(),
  /** Donne accès à des données personnelles ou à l'administration. */
  sensitive: z.boolean(),
  /** Réservée au Super-administrateur : non cochable pour les autres rôles. */
  reserved: z.boolean(),
});
export type PermissionInfo = z.output<typeof permissionSchema>;

/** Un rôle : `GET /api/v1/admin/roles/{id}`. */
export const roleSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  description: z.string().nullable(),
  /** Rôle prévu par le cahier des charges : ni renommable, ni supprimable. */
  isSystem: z.boolean(),
  /** Super-administrateur : toutes les permissions, non modifiables. */
  isLocked: z.boolean(),
  permissions: z.array(z.string()),
  defaultPermissions: z.array(z.string()),
  usersCount: z.number().int(),
  updatedAt: isoDateTimeSchema.nullable(),
});
export type Role = z.output<typeof roleSchema>;
export type RolePayload = z.input<typeof roleSchema>;

/** Formulaire d'un rôle : la liste complète des permissions cochées (`POST`, `PATCH`). */
export const roleInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "required")
    .min(2, "nameLength" satisfies RoleErrorKey)
    .max(60, "nameLength"),
  description: z
    .string()
    .trim()
    .max(255, "descriptionLength" satisfies RoleErrorKey)
    .transform((value) => value || null),
  permissions: z.array(z.string()).max(50),
});
export type RoleFormValues = z.input<typeof roleInputSchema>;
export type RoleInput = z.output<typeof roleInputSchema>;

export function toRoleFormValues(role?: Role): RoleFormValues {
  return {
    name: role?.name ?? "",
    description: role?.description ?? "",
    permissions: role?.permissions ?? [],
  };
}

/** Les permissions par groupe, dans l'ordre du catalogue. */
export function groupPermissions(
  permissions: readonly PermissionInfo[],
): [string, PermissionInfo[]][] {
  const groups = new Map<string, PermissionInfo[]>();
  for (const permission of permissions) {
    groups.set(permission.group, [...(groups.get(permission.group) ?? []), permission]);
  }
  return [...groups];
}
