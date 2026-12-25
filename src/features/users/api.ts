import "server-only";
import { ADMIN_PAGE_SIZE } from "@/core/admin/content/status";
import { pageQuery, paginatedSchema, type Paginated } from "@/core/api/types";
import { authorizedRequest } from "@/core/auth/dal";
import { userSchema, type User, type UserCreate, type UserUpdate } from "./schema";

const BASE_PATH = "/v1/admin/users";
/** Page la plus longue acceptée par l'API. */
const MAX_PAGE_SIZE = 100;

/** Une page des comptes. */
export async function listUsers(page = 1): Promise<Paginated<User>> {
  return authorizedRequest("GET", `${BASE_PATH}?${pageQuery(page, ADMIN_PAGE_SIZE)}`, {
    schema: paginatedSchema(userSchema),
  });
}

/**
 * Un compte, ou `null`. L'API n'a pas de lecture par identifiant : le compte est cherché parmi les
 * 100 premiers, ce qui couvre largement l'équipe.
 */
export async function findUser(id: string): Promise<User | null> {
  const page = await authorizedRequest("GET", `${BASE_PATH}?${pageQuery(1, MAX_PAGE_SIZE)}`, {
    schema: paginatedSchema(userSchema),
  });
  return page.items.find((user) => user.id === id) ?? null;
}

export async function createUser(input: UserCreate): Promise<User> {
  return authorizedRequest("POST", BASE_PATH, { schema: userSchema, body: input });
}

export async function updateUser(id: string, changes: Partial<UserUpdate>): Promise<User> {
  return authorizedRequest("PATCH", `${BASE_PATH}/${encodeURIComponent(id)}`, {
    schema: userSchema,
    body: changes,
  });
}
