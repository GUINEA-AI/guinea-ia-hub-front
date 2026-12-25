import type { Messages } from "next-intl";
import { z } from "zod";
import { isoDateTimeSchema } from "@/core/api/types";

// Comptes de l'équipe (guinee-ia-back/app/schemas/common/user.py) : `users:manage`.

/** Clé d'un message d'erreur : sous `Admin.users.errors`, ou commun (`Forms.errors`). */
export type UserErrorKey =
  keyof Messages["Admin"]["users"]["errors"] | keyof Messages["Forms"]["errors"];

/** Compte : `GET /api/v1/admin/users`. */
export const userSchema = z.object({
  id: z.string().min(1),
  email: z.string(),
  fullName: z.string(),
  /** Nom du rôle, tel qu'il est affiché (« Éditeur »). */
  role: z.string(),
  isActive: z.boolean(),
  lastLoginAt: isoDateTimeSchema.nullable(),
});
export type User = z.output<typeof userSchema>;
export type UserPayload = z.input<typeof userSchema>;

/** `PASSWORD_MIN_LENGTH` du backend. */
export const PASSWORD_MIN_LENGTH = 12;

const fullName = z
  .string()
  .trim()
  .min(1, "required")
  .min(2, "nameLength" satisfies UserErrorKey)
  .max(150, "nameLength");
const role = z.string().min(1, "required").max(60);

/** Création d'un compte : `POST /api/v1/admin/users`. */
export const userCreateSchema = z.object({
  fullName,
  email: z.string().trim().pipe(z.email("emailInvalid")),
  role,
  // Même règle que le backend : au moins 12 caractères, une lettre et un chiffre.
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, "passwordWeak")
    .max(128, "passwordWeak")
    .refine((value) => /\p{L}/u.test(value) && /\d/.test(value), "passwordWeak"),
});
export type UserCreateValues = z.input<typeof userCreateSchema>;
export type UserCreate = z.output<typeof userCreateSchema>;

export const userCreateDefaults: UserCreateValues = {
  fullName: "",
  email: "",
  role: "",
  password: "",
};

/** Modification d'un compte : `PATCH /api/v1/admin/users/{id}`. */
export const userUpdateSchema = z.object({ fullName, role, isActive: z.boolean() });
export type UserUpdateValues = z.input<typeof userUpdateSchema>;
export type UserUpdate = z.output<typeof userUpdateSchema>;

export function toUserUpdateValues(user: User): UserUpdateValues {
  return { fullName: user.fullName, role: user.role, isActive: user.isActive };
}
