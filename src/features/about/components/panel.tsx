import { cn } from "@/lib/utils";

/** Encadré de la maquette (`.panel`), commun à la vision, la mission, les objectifs et les activités. */
export function Panel({ className, ...props }: Readonly<React.ComponentProps<"div">>) {
  return <div className={cn("bg-card rounded-lg border p-[22px]", className)} {...props} />;
}
