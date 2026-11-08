import { cn } from "@/lib/utils";

const STRIPES = ["bg-flag-red", "bg-flag-yellow", "bg-flag-green"] as const;

export function FlagStrip() {
  return (
    <div aria-hidden className="flex h-1">
      {STRIPES.map((color) => (
        <span key={color} className={cn("flex-1", color)} />
      ))}
    </div>
  );
}
