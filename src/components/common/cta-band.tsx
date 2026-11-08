import { ButtonLink } from "./button-link";

type CtaBandProps = {
  title: string;
  description: string;
  /** Le premier lien est mis en avant, les suivants sont en contour. */
  actions: readonly { href: string; label: string }[];
};

export function CtaBand({ title, description, actions }: Readonly<CtaBandProps>) {
  return (
    <div className="bg-hero text-hero-ink flex flex-wrap items-center justify-between gap-6 rounded-[14px] p-6 sm:p-10">
      <div>
        <h2 className="text-[clamp(22px,3vw,30px)] leading-tight font-extrabold text-white">
          {title}
        </h2>
        <p className="text-hero-muted mt-2 max-w-[520px]">{description}</p>
      </div>
      <div className="flex flex-wrap gap-2.5">
        {actions.map((action, index) => (
          <ButtonLink
            key={action.href}
            href={action.href}
            variant={index === 0 ? "on-dark" : "on-dark-outline"}
          >
            {action.label}
          </ButtonLink>
        ))}
      </div>
    </div>
  );
}
