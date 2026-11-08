import { cacheLife, cacheTag } from "next/cache";
import { apiGet } from "@/core/api/client";
import { isMockMode } from "@/core/api/source";
import { mockStats } from "./mock";
import { statsSchema, type Stats } from "./schema";

export async function getStats(): Promise<Stats> {
  "use cache";
  cacheLife("hours");
  cacheTag("stats");
  if (isMockMode()) return mockStats;
  return apiGet("/v1/stats", statsSchema);
}
