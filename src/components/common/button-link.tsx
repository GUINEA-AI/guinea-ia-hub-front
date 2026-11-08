import { cva, type VariantProps } from "class-variance-authority";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

// Base shadcn (focus, icônes, désactivé) sans ses couleurs ni ses tailles,
// remplacées par celles de la maquette (lignes 75 à 87).
export const buttonLinkVariants = cva(
  cn(buttonVariants({ variant: null, size: null }), "gap-2 font-semibold"),
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:bg-green-hover",
        outline: "border-line-strong bg-card hover:border-primary hover:text-primary",
        ghost: "text-primary underline-offset-4 hover:underline",
        "on-dark": "text-green-deep bg-white hover:bg-white/90",
        "on-dark-outline": "border-white/35 text-white hover:border-white",
      },
      size: {
        default: "h-11 px-[18px] text-[14.5px]",
        sm: "h-9 px-3 text-[13px]",
      },
    },
    compoundVariants: [{ variant: "ghost", className: "px-1.5" }],
    defaultVariants: { variant: "primary", size: "default" },
  },
);

export type ButtonLinkVariant = NonNullable<VariantProps<typeof buttonLinkVariants>["variant"]>;

type ButtonLinkProps = React.ComponentProps<typeof Link> & VariantProps<typeof buttonLinkVariants>;

export function ButtonLink({ variant, size, className, ...props }: Readonly<ButtonLinkProps>) {
  return <Link className={cn(buttonLinkVariants({ variant, size }), className)} {...props} />;
}
