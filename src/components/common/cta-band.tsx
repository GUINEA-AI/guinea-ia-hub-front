import { ButtonLink } from "./button-link";

type CtaBandProps = {
  title: string;
  description: string;
  /** Le premier lien est mis en avant, les suivants sont en contour. */
  actions: readonly { href: string; label: string }[];
};

export function CtaBand({ title, description, actions }: Readonly<CtaBandProps>) {
  return (
    <div className="border-primary flex flex-wrap items-end justify-between gap-6 border-t-2 pt-8">
      <div>
        <h2 className="text-[clamp(22px,3vw,28px)] leading-tight font-extrabold">{title}</h2>
        <p className="text-muted-foreground mt-2 max-w-[520px]">{description}</p>
      </div>
      <div className="flex flex-wrap gap-2.5">
        {actions.map((action, index) => (
          <ButtonLink
            key={action.href}
            href={action.href}
            variant={index === 0 ? "primary" : "outline"}
          >
            {action.label}
          </ButtonLink>
        ))}
      </div>
    </div>
  );
}
