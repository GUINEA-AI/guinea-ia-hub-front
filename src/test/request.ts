import { createTranslator } from "next-intl";
import { vi } from "vitest";
import { toLocale } from "@/i18n/locale";
import messages from "../../messages/fr.json";

/**
 * Requête simulée pour `next/headers` : cookies et en-têtes modifiables par les tests.
 * Dans un test : `vi.mock("next/headers", () => import("@/test/request").then((m) => m.nextHeaders));`
 */
export const fakeRequest = {
  cookies: new Map<string, string>(),
  headers: new Headers(),
  reset() {
    this.cookies.clear();
    this.headers = new Headers();
    cookieStore.set.mockClear();
  },
};

const cookieStore = {
  get: (name: string) => {
    const value = fakeRequest.cookies.get(name);
    return value === undefined ? undefined : { name, value };
  },
  set: vi.fn((name: string, value: string) => {
    fakeRequest.cookies.set(name, value);
  }),
  delete: (name: string) => {
    fakeRequest.cookies.delete(name);
  },
};

export const nextHeaders = {
  cookies: async () => cookieStore,
  headers: async () => fakeRequest.headers,
};

export { cookieStore };

/** `redirect` interrompt le rendu en levant une erreur, comme dans Next. */
export class RedirectError extends Error {
  constructor(readonly href: string) {
    super(`redirect ${href}`);
  }
}

/**
 * Pour les Server Actions et la DAL :
 * `vi.mock("@/i18n/navigation", () => import("@/test/request").then((m) => m.i18nNavigation));`
 * `vi.mock("next-intl/server", () => import("@/test/request").then((m) => m.intlServer));`
 */
export const i18nNavigation = {
  redirect: vi.fn(({ href }: { href: string; locale: string }): never => {
    throw new RedirectError(href);
  }),
};

export const intlServer = {
  getLocale: async () => "fr",
  getTranslations: async ({ locale, namespace }: { locale: string; namespace?: string }) =>
    createTranslator({ locale: toLocale(locale), messages, namespace: namespace as never }),
};
