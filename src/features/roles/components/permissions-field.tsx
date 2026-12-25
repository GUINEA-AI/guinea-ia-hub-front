"use client";

import { useTranslations } from "next-intl";
import { Controller, useFormContext } from "react-hook-form";
import { ToneBadge } from "@/components/common/tone-badge";
import { groupPermissions, type PermissionInfo, type RoleFormValues } from "../schema";

type PermissionsFieldProps = {
  catalogue: readonly PermissionInfo[];
  /** Toutes les cases désactivées : Super-administrateur, ou lecture seule. */
  disabled: boolean;
};

/**
 * Matrice des permissions d'un rôle : une case par permission, rangées par groupe. Les permissions
 * réservées au Super-administrateur ne se cochent pas ; les sensibles sont signalées.
 */
export function PermissionsField({ catalogue, disabled }: Readonly<PermissionsFieldProps>) {
  const t = useTranslations("Admin.roles");
  const { control } = useFormContext<RoleFormValues>();

  return (
    <Controller
      control={control}
      name="permissions"
      render={({ field }) => {
        const toggle = (code: string, checked: boolean) =>
          field.onChange(
            checked ? [...field.value, code].sort() : field.value.filter((value) => value !== code),
          );
        return (
          <div className="flex flex-col gap-6">
            {groupPermissions(catalogue).map(([group, permissions]) => (
              <fieldset key={group} className="flex flex-col gap-3">
                <legend className="mb-2 font-semibold">{group}</legend>
                {permissions.map((permission) => {
                  const id = `permission-${permission.code.replace(":", "-")}`;
                  return (
                    <div key={permission.code} className="flex items-start gap-3">
                      <input
                        id={id}
                        type="checkbox"
                        checked={field.value.includes(permission.code)}
                        onChange={(event) => toggle(permission.code, event.target.checked)}
                        onBlur={field.onBlur}
                        disabled={disabled || permission.reserved}
                        aria-describedby={`${id}-help`}
                        className="accent-primary mt-0.5 size-5 shrink-0"
                      />
                      <div className="flex flex-col gap-0.5">
                        <label
                          htmlFor={id}
                          className="flex flex-wrap items-center gap-2 text-sm font-medium"
                        >
                          {permission.label}
                          {permission.sensitive && (
                            <ToneBadge tone="gold">{t("sensitive")}</ToneBadge>
                          )}
                        </label>
                        <p id={`${id}-help`} className="text-muted-foreground text-sm">
                          {permission.description}
                          {permission.reserved && ` ${t("reserved")}`}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </fieldset>
            ))}
          </div>
        );
      }}
    />
  );
}
