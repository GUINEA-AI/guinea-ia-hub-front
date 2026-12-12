import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeJwt, PROXY_IP, VISITOR_IP } from "@/test/auth";
import { cookieStore, fakeRequest } from "@/test/request";
import { clearTokens, readClientIp, readTokens, saveTokens } from "./session";
import { ACCESS_COOKIE, REFRESH_COOKIE } from "./tokens";

vi.mock("next/headers", () => import("@/test/request").then((m) => m.nextHeaders));

describe("session", () => {
  beforeEach(() => {
    fakeRequest.reset();
  });

  it("enregistre, relit puis efface les jetons", async () => {
    const refreshToken = makeJwt(Date.now() + 86_400_000);
    await saveTokens({ accessToken: "acces", refreshToken, expiresIn: 900 });

    expect(cookieStore.set).toHaveBeenCalledWith(
      ACCESS_COOKIE,
      "acces",
      expect.objectContaining({ httpOnly: true, maxAge: 900 }),
    );
    await expect(readTokens()).resolves.toEqual({ access: "acces", refresh: refreshToken });

    await clearTokens();
    await expect(readTokens()).resolves.toEqual({ access: undefined, refresh: undefined });
  });

  it("lit l'IP ajoutée par le proxy de confiance (TRUSTED_PROXY_COUNT=1 en test)", async () => {
    await expect(readClientIp()).resolves.toBeUndefined();

    fakeRequest.headers.set("x-forwarded-for", `${PROXY_IP}, ${VISITOR_IP}`);
    await expect(readClientIp()).resolves.toBe(VISITOR_IP);
    expect(fakeRequest.cookies.has(REFRESH_COOKIE)).toBe(false);
  });
});
