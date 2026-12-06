"use server";

import { getTranslations } from "next-intl/server";
import { ApiError } from "@/core/api/client";
import { adminAction, type ActionState } from "@/core/auth/admin-action";
import { uploadImage } from "./api";
import { checkImage } from "./schema";

/** Résultat d'un envoi : l'adresse de l'image quand il a réussi. */
export type UploadState = ActionState & { url?: string };

/**
 * Envoie l'image choisie dans le back-office (`file` du formulaire). Le fichier est revérifié ici :
 * l'action est un point d'entrée public. Tant que le backend n'a pas livré l'envoi (501, palier P05),
 * le message invite à coller une adresse.
 */
export async function uploadImageAction(locale: string, formData: FormData): Promise<UploadState> {
  return adminAction<UploadState>(locale, "media:upload", async (context) => {
    const t = await getTranslations({ locale: context.locale, namespace: "Admin.media" });
    const file = formData.get("file");
    const error = checkImage(file);
    if (error) return { ok: false, message: t(`errors.${error}`) };

    try {
      const media = await uploadImage(file as File);
      return { ok: true, message: t("uploaded"), url: media.url };
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 501) {
        return { ok: false, message: t("errors.unavailable") };
      }
      throw failure;
    }
  });
}
