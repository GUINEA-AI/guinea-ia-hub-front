export type TeamMember = {
  id: string;
  role: string;
  detail: string;
  /** Avatar en initiales, en attendant les photos. */
  initials: string;
};

export function TeamGrid({ members }: Readonly<{ members: readonly TeamMember[] }>) {
  return (
    <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {members.map((member) => (
        <li key={member.id} className="bg-card flex flex-col gap-1 rounded-lg border p-5">
          <span
            aria-hidden
            className="bg-accent text-primary font-heading mb-2.5 flex size-[52px] items-center justify-center rounded-full font-extrabold"
          >
            {member.initials}
          </span>
          <span className="text-[15px] font-bold">{member.role}</span>
          <span className="text-muted-foreground text-[13.5px]">{member.detail}</span>
        </li>
      ))}
    </ul>
  );
}
