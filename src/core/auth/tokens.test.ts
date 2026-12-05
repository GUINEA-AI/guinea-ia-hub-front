import { afterEach, describe, expect, it, vi } from "vitest";
import { makeJwt, PROXY_IP, VISITOR_IP } from "@/test/auth";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  clientIpFrom,
  isTokenUsable,
  sessionCookies,
  tokenExpiry,
} from "./tokens";

const NOW = Date.parse("2026-12-05T10:00:00Z");
const MINUTE = 60_000;

describe("tokenExpiry", () => {
  it("lit la date d'expiration d'un JWT", () => {
    expect(tokenExpiry(makeJwt(NOW))).toBe(NOW / 1000);
  });

  it("renvoie null pour un jeton illisible", () => {
    expect(tokenExpiry("sans-point")).toBeNull();
    expect(tokenExpiry("a.%%%.c")).toBeNull();
    expect(tokenExpiry(`a.${btoa("pas du json")}.c`)).toBeNull();
    expect(tokenExpiry(`a.${btoa('{"sub":"u1"}')}.c`)).toBeNull();
  });
});

describe("isTokenUsable", () => {
  it("accepte un jeton qui expire dans plus de 30 secondes", () => {
    expect(isTokenUsable(makeJwt(NOW + MINUTE), NOW)).toBe(true);
  });

  it("refuse un jeton absent, illisible, expiré ou sur le point d'expirer", () => {
    expect(isTokenUsable(undefined, NOW)).toBe(false);
    expect(isTokenUsable("illisible", NOW)).toBe(false);
    expect(isTokenUsable(makeJwt(NOW - MINUTE), NOW)).toBe(false);
    expect(isTokenUsable(makeJwt(NOW + 20_000), NOW)).toBe(false);
  });
});

describe("sessionCookies", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  const tokens = {
    accessToken: "acces",
    refreshToken: makeJwt(NOW + 7 * 24 * 60 * MINUTE),
    expiresIn: 900,
  };

  it("pose deux cookies httpOnly : l'accès pour expiresIn, le rafraîchissement jusqu'à son expiration", () => {
    const [access, refresh] = sessionCookies(tokens, NOW);

    expect(access).toEqual({
      name: ACCESS_COOKIE,
      value: "acces",
      options: { httpOnly: true, secure: false, sameSite: "lax", path: "/", maxAge: 900 },
    });
    expect(refresh.name).toBe(REFRESH_COOKIE);
    expect(refresh.options.maxAge).toBe(7 * 24 * 60 * 60);
  });

  it("rend les cookies `secure` en production", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(sessionCookies(tokens, NOW).every(({ options }) => options.secure)).toBe(true);
  });

  it("retombe sur expiresIn quand le jeton de rafraîchissement est illisible", () => {
    const [, refresh] = sessionCookies({ ...tokens, refreshToken: "illisible" }, NOW);
    expect(refresh.options.maxAge).toBe(900);
  });

  it("ne donne jamais de durée négative", () => {
    const [, refresh] = sessionCookies({ ...tokens, refreshToken: makeJwt(NOW - MINUTE) }, NOW);
    expect(refresh.options.maxAge).toBe(0);
  });
});

describe("clientIpFrom", () => {
  const SPOOFED = "192.0.2.99";

  it("garde l'adresse ajoutée par le proxy de confiance, pas celle écrite par le client", () => {
    // Le client envoie une fausse adresse ; Nginx ajoute à la fin celle qu'il voit.
    expect(clientIpFrom(`${SPOOFED}, ${VISITOR_IP}`, 1)).toBe(VISITOR_IP);
    expect(clientIpFrom(VISITOR_IP, 1)).toBe(VISITOR_IP);
  });

  it("remonte d'un cran par proxy de confiance", () => {
    expect(clientIpFrom(`${SPOOFED}, ${VISITOR_IP}, ${PROXY_IP}`, 2)).toBe(VISITOR_IP);
  });

  it("ne fait confiance à rien sans proxy de confiance", () => {
    expect(clientIpFrom(VISITOR_IP, 0)).toBeUndefined();
  });

  it("renvoie undefined sans en-tête, avec un en-tête vide ou trop court", () => {
    expect(clientIpFrom(null, 1)).toBeUndefined();
    expect(clientIpFrom(" , ", 1)).toBeUndefined();
    expect(clientIpFrom(VISITOR_IP, 2)).toBeUndefined();
  });
});
