import { cn } from "@/lib/utils";

/** Petite étiquette au-dessus d'un titre (catégorie d'une fiche, libellé d'une carte). */
export function Eyebrow({ className, ...props }: Readonly<React.ComponentProps<"p">>) {
  return <p className={cn("text-primary text-sm font-semibold", className)} {...props} />;
}
