import { cn } from "@/lib/utils";

export function Container({ className, ...props }: Readonly<React.ComponentProps<"div">>) {
  return <div className={cn("mx-auto w-full max-w-[1180px] px-5", className)} {...props} />;
}
