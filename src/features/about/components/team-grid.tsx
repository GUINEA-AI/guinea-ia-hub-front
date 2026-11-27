export type TeamMember = {
  id: string;
  role: string;
  detail: string;
};

export function TeamGrid({ members }: Readonly<{ members: readonly TeamMember[] }>) {
  return (
    <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
      {members.map((member) => (
        <li key={member.id} className="flex flex-col gap-0.5 border-t py-3.5">
          <span className="text-[15px] font-bold">{member.role}</span>
          <span className="text-muted-foreground text-[13.5px]">{member.detail}</span>
        </li>
      ))}
    </ul>
  );
}
