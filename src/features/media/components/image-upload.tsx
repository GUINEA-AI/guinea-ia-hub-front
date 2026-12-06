"use client";

import { ImageUpIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useId, useRef, useState, useTransition } from "react";
import { buttonLinkVariants } from "@/components/common/button-link";
import { cn } from "@/lib/utils";
import { uploadImageAction, type UploadState } from "../actions";
import { checkImage, IMAGE_TYPES } from "../schema";

type ImageUploadProps = {
  /** Reçoit l'adresse de l'image enregistrée par le backend. */
  onUploaded: (url: string) => void;
};

/**
 * Bouton « Choisir une image » : ouvre le sélecteur de fichiers de l'appareil, vérifie le fichier,
 * l'envoie au backend et rend son adresse. Le résultat s'annonce dans une région `status`.
 */
export function ImageUpload({ onUploaded }: Readonly<ImageUploadProps>) {
  const t = useTranslations("Admin.media");
  const locale = useLocale();
  const inputRef = useRef<HTMLInputElement>(null);
  const hintId = useId();
  const [pending, startTransition] = useTransition();
  const [state, setState] = useState<UploadState>({});

  const send = (file: File | undefined) => {
    const error = checkImage(file);
    if (error) {
      setState({ ok: false, message: t(`errors.${error}`) });
      return;
    }
    const formData = new FormData();
    formData.set("file", file as File);
    startTransition(async () => {
      const result = await uploadImageAction(locale, formData);
      setState(result);
      if (result.url) onUploaded(result.url);
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={pending}
          aria-describedby={hintId}
          onClick={() => inputRef.current?.click()}
          className={cn(buttonLinkVariants({ variant: "outline", size: "sm" }), "rounded-lg")}
        >
          <ImageUpIcon aria-hidden className="size-4" />
          {pending ? t("uploading") : t("choose")}
        </button>
        <p id={hintId} className="text-muted-foreground text-sm">
          {t("hint")}
        </p>
      </div>
      {/* Le vrai champ fichier reste caché : le bouton ci-dessus l'ouvre. */}
      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_TYPES.join(",")}
        tabIndex={-1}
        aria-hidden
        className="sr-only"
        onChange={(event) => {
          send(event.target.files?.[0]);
          // Permet de renvoyer le même fichier après une erreur.
          event.target.value = "";
        }}
      />
      <div role="status">
        {state.message && (
          <p className={cn("text-sm", state.ok === false && "text-destructive")}>{state.message}</p>
        )}
      </div>
    </div>
  );
}
