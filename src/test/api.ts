import { vi } from "vitest";

/** Remplace fetch pour le test en cours ; vitest.setup.ts le restaure après chaque test. */
export function stubFetch() {
  const fetchMock = vi.fn<typeof fetch>();
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

/** Fige Date.now() sur la date de la démo J1 ; les timers restent réels. */
export function freezeToday(iso = "2026-11-08T12:00:00Z") {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(iso));
}
