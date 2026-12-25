"use client";

import { useTranslations } from "next-intl";
import {
  useFormContext,
  useWatch,
  type FieldValues,
  type Path,
  type PathValue,
} from "react-hook-form";
import { ImageUpload } from "@/core/media/components/image-upload";
import { imagePreviewUrl } from "@/core/media/schema";
import { cn } from "@/lib/utils";
import { FormBlock, TextArea, TextInput } from "@/core/form/fields";
import { SEO_LENGTHS } from "./seo";

type ImageFieldProps = {
  name: string;
  label: string;
  help: string;
  previewLabel: string;
  /** `media:upload` : bouton « Choisir une image ». */
  canUpload: boolean;
  /** `cover` : bandeau 2:1 ; `avatar` : petit rond, pour une photo. */
  shape?: "cover" | "avatar";
};

/**
 * Image d'un contenu : envoi depuis l'appareil, adresse (remplie par l'envoi, ou collée) et aperçu
 * dès que l'adresse est valide.
 */
export function ImageField({
  name,
  label,
  help,
  previewLabel,
  canUpload,
  shape = "cover",
}: Readonly<ImageFieldProps>) {
  const { setValue } = useFormContext<FieldValues>();
  const src = imagePreviewUrl(useWatch<FieldValues>({ name }) ?? "");
  const avatar = shape === "avatar";

  return (
    <>
      {canUpload && (
        <ImageUpload
          onUploaded={(url) =>
            setValue(name as Path<FieldValues>, url as PathValue<FieldValues, string>, {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
        />
      )}
      <TextInput name={name} label={label} help={help} placeholder="https://" />
      {src && (
        <figure className={cn("flex gap-2", avatar ? "items-center gap-3" : "flex-col")}>
          {/* Adresse saisie par l'équipe, sur n'importe quel hôte : pas d'optimisation next/image. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt=""
            className={
              avatar
                ? "size-16 rounded-full border object-cover"
                : "bg-secondary aspect-[2/1] w-full max-w-md rounded-lg border object-cover"
            }
          />
          <figcaption className="text-muted-foreground text-sm">{previewLabel}</figcaption>
        </figure>
      )}
    </>
  );
}

type ContentBlocksProps = {
  readOnly: boolean;
  /** `media:upload` : bouton « Choisir une image » pour la couverture. */
  canUpload: boolean;
  /** Textes d'aide de la ressource : `coverHelp`, `metaTitleHelp`, `metaDescriptionHelp`. */
  helpNamespace: "Admin.events.form" | "Admin.news.form";
};

/**
 * Derniers blocs du formulaire d'un contenu publiable (événement, article) : l'image de couverture
 * (`coverImageUrl`), puis le référencement (`metaTitle`, `metaDescription`).
 */
export function CoverAndSeoBlocks({
  readOnly,
  canUpload,
  helpNamespace,
}: Readonly<ContentBlocksProps>) {
  const t = useTranslations("Admin.form");
  const help = useTranslations(helpNamespace);

  return (
    <>
      <FormBlock legend={t("cover.legend")} disabled={readOnly}>
        <ImageField
          name="coverImageUrl"
          label={t("cover.url")}
          help={help("coverHelp")}
          previewLabel={t("cover.preview")}
          canUpload={canUpload && !readOnly}
        />
      </FormBlock>
      <FormBlock legend={t("seo.legend")} disabled={readOnly}>
        <TextInput
          name="metaTitle"
          label={t("seo.metaTitle")}
          help={help("metaTitleHelp")}
          max={SEO_LENGTHS.metaTitle}
        />
        <TextArea
          name="metaDescription"
          label={t("seo.metaDescription")}
          help={help("metaDescriptionHelp")}
          max={SEO_LENGTHS.metaDescription}
        />
      </FormBlock>
    </>
  );
}
