import { cva, type VariantProps } from "class-variance-authority";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export const toneBadgeVariants = cva("h-auto px-2.5 py-0.5 font-semibold", {
  variants: {
    tone: {
      neutral: "bg-secondary text-muted-foreground",
      green: "bg-accent text-accent-foreground",
      gold: "bg-gold-soft text-gold-foreground",
      blue: "bg-blue-soft text-blue",
      red: "bg-red-soft text-destructive",
      solid: "bg-[rgb(5_30_18/0.72)] text-white",
    },
  },
  defaultVariants: { tone: "neutral" },
});

export type Tone = NonNullable<VariantProps<typeof toneBadgeVariants>["tone"]>;

type ToneBadgeProps = React.ComponentProps<typeof Badge> & VariantProps<typeof toneBadgeVariants>;

export function ToneBadge({ tone, className, ...props }: Readonly<ToneBadgeProps>) {
  return <Badge className={cn(toneBadgeVariants({ tone }), className)} {...props} />;
}
