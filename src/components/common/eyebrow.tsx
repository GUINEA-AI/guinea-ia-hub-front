import { cn } from "@/lib/utils";

export function Eyebrow({ className, ...props }: Readonly<React.ComponentProps<"p">>) {
  return (
    <p
      className={cn(
        "text-primary font-mono text-[11.5px] font-medium tracking-[0.08em] uppercase",
        className,
      )}
      {...props}
    />
  );
}
