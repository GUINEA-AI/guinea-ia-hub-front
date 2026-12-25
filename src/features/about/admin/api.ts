import "server-only";
import { z } from "zod";
import { authorizedRequest } from "@/core/auth/dal";
import { siteSettingsSchema, type SiteSettings } from "@/core/site/schema";
import { aboutPageSchema, type AboutSection, type AboutSectionKey } from "../schema";
import {
  keyFigureSchema,
  teamMemberAdminSchema,
  type KeyFigure,
  type KeyFigureInput,
  type SettingsInput,
  type TeamMemberAdmin,
  type TeamMemberInput,
} from "./schema";

// Appels authentifiés du back-office À propos et site, jamais mis en cache. Le backend n'a pas de
// lecture « admin » des paramètres ni des sections : les routes publiques servent, elles renvoient
// aussi les sections vides.

const byPosition = (a: { position: number }, b: { position: number }) => a.position - b.position;
const segment = (value: string | number) => encodeURIComponent(String(value));

export async function getSettings(): Promise<SiteSettings> {
  return authorizedRequest("GET", "/v1/site/settings", { schema: siteSettingsSchema });
}

export async function updateSettings(input: SettingsInput): Promise<SiteSettings> {
  return authorizedRequest("PATCH", "/v1/admin/site/settings", {
    schema: siteSettingsSchema,
    body: input,
  });
}

export async function getAboutSections(): Promise<AboutSection[]> {
  const page = await authorizedRequest("GET", "/v1/about", { schema: aboutPageSchema });
  return page.sections.toSorted(byPosition);
}

export async function updateAboutSection(
  key: AboutSectionKey,
  changes: { title: string; content: string },
): Promise<void> {
  await authorizedRequest("PATCH", `/v1/admin/about-sections/${segment(key)}`, { body: changes });
}

export async function listTeam(): Promise<TeamMemberAdmin[]> {
  const team = await authorizedRequest("GET", "/v1/admin/team", {
    schema: z.array(teamMemberAdminSchema),
  });
  return team.toSorted(byPosition);
}

/** Un membre par son identifiant, ou `null` (le backend n'a pas de lecture d'un seul membre). */
export async function getTeamMember(id: string): Promise<TeamMemberAdmin | null> {
  return (await listTeam()).find((member) => member.id === id) ?? null;
}

export async function createTeamMember(input: TeamMemberInput): Promise<TeamMemberAdmin> {
  return authorizedRequest("POST", "/v1/admin/team", {
    schema: teamMemberAdminSchema,
    body: input,
  });
}

export async function updateTeamMember(id: string, input: TeamMemberInput): Promise<void> {
  await authorizedRequest("PATCH", `/v1/admin/team/${segment(id)}`, { body: input });
}

export async function deleteTeamMember(id: string): Promise<void> {
  await authorizedRequest("DELETE", `/v1/admin/team/${segment(id)}`);
}

export async function listKeyFigures(): Promise<KeyFigure[]> {
  const figures = await authorizedRequest("GET", "/v1/admin/key-figures", {
    schema: z.array(keyFigureSchema),
  });
  return figures.toSorted(byPosition);
}

export async function createKeyFigure(input: KeyFigureInput): Promise<void> {
  await authorizedRequest("POST", "/v1/admin/key-figures", { body: input });
}

export async function updateKeyFigure(id: number, input: KeyFigureInput): Promise<void> {
  await authorizedRequest("PUT", `/v1/admin/key-figures/${segment(id)}`, { body: input });
}

export async function deleteKeyFigure(id: number): Promise<void> {
  await authorizedRequest("DELETE", `/v1/admin/key-figures/${segment(id)}`);
}
