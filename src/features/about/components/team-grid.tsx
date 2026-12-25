import Image from "next/image";
import { mediaVariant } from "@/core/media/variants";
import type { TeamMember } from "../schema";

const PHOTO_SIZE = 48;

/** « Awa Camara » → « AC » : à la place de la photo quand il n'y en a pas. */
export function initials(fullName: string): string {
  return fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toLocaleUpperCase("fr"))
    .join("");
}

export function TeamGrid({ members }: Readonly<{ members: readonly TeamMember[] }>) {
  return (
    <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
      {members.map((member) => (
        <li key={member.id} className="flex items-start gap-3 border-t py-3.5">
          {member.photoUrl ? (
            // Image du backend (/media/…) : déjà redimensionnée en WebP, pas d'optimisation par Next.
            // La plus petite taille suffit pour une vignette de 48 px.
            <Image
              src={mediaVariant(member.photoUrl, "small")}
              alt=""
              width={PHOTO_SIZE}
              height={PHOTO_SIZE}
              unoptimized
              className="size-12 shrink-0 rounded-full object-cover"
            />
          ) : (
            <span
              aria-hidden
              className="bg-accent text-primary flex size-12 shrink-0 items-center justify-center rounded-full text-sm font-bold"
            >
              {initials(member.fullName)}
            </span>
          )}
          <span className="flex flex-col gap-0.5">
            {member.linkedinUrl ? (
              <a
                href={member.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary text-[15px] font-bold underline-offset-2 hover:underline"
              >
                {member.fullName}
              </a>
            ) : (
              <span className="text-[15px] font-bold">{member.fullName}</span>
            )}
            <span className="text-muted-foreground text-[13.5px]">{member.positionTitle}</span>
            {member.team && (
              <span className="text-muted-foreground text-[13.5px]">{member.team}</span>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}
