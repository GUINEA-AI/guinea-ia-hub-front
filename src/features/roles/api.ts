import "server-only";
import { z } from "zod";
import { ApiError } from "@/core/api/client";
import { authorizedRequest } from "@/core/auth/dal";
import {
  permissionSchema,
  roleSchema,
  type PermissionInfo,
  type Role,
  type RoleInput,
} from "./schema";

const ROLES_PATH = "/v1/admin/roles";
const rolePath = (id: number) => `${ROLES_PATH}/${id}`;

/** Le catalogue des permissions, par groupe. */
export async function listPermissions(): Promise<PermissionInfo[]> {
  return authorizedRequest("GET", "/v1/admin/permissions", { schema: z.array(permissionSchema) });
}

/** Tous les rôles, avec leurs permissions et leur nombre de comptes. */
export async function listRoles(): Promise<Role[]> {
  return authorizedRequest("GET", ROLES_PATH, { schema: z.array(roleSchema) });
}

/** Un rôle, ou `null` s'il est inconnu. */
export async function getRole(id: number): Promise<Role | null> {
  try {
    return await authorizedRequest("GET", rolePath(id), { schema: roleSchema });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function createRole(input: RoleInput): Promise<Role> {
  return authorizedRequest("POST", ROLES_PATH, { schema: roleSchema, body: input });
}

export async function updateRole(id: number, changes: Partial<RoleInput>): Promise<Role> {
  return authorizedRequest("PATCH", rolePath(id), { schema: roleSchema, body: changes });
}

/** Rétablit les permissions par défaut d'un rôle prévu. */
export async function resetRole(id: number): Promise<Role> {
  return authorizedRequest("POST", `${rolePath(id)}/reset`, { schema: roleSchema });
}

/** Supprime un rôle créé par l'équipe, sans compte rattaché (409 sinon). */
export async function deleteRole(id: number): Promise<void> {
  await authorizedRequest("DELETE", rolePath(id));
}
