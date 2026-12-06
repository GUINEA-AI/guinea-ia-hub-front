import { beforeEach, describe, expect, it, vi } from "vitest";
import { getCurrentUser } from "@/core/auth/dal";
import { ACCESS_COOKIE } from "@/core/auth/tokens";
import { stubFetch } from "@/test/api";
import { makeUser } from "@/test/auth";
import { jsonResponse } from "@/test/factories";
import { fakeRequest } from "@/test/request";
import { uploadImageAction } from "./actions";

vi.mock("next/headers", () => import("@/test/request").then((m) => m.nextHeaders));
vi.mock("@/i18n/navigation", () => import("@/test/request").then((m) => m.i18nNavigation));
vi.mock("next-intl/server", () => import("@/test/request").then((m) => m.intlServer));
vi.mock("@/core/auth/dal", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/core/auth/dal")>()),
  getCurrentUser: vi.fn(),
}));

const MEDIA = {
  url: "/media/2027/01/abc-medium.webp",
  width: 960,
  height: 540,
  variants: {
    small: "/media/2027/01/abc-small.webp",
    medium: "/media/2027/01/abc-medium.webp",
    large: "/media/2027/01/abc-large.webp",
  },
};

let fetchMock: ReturnType<typeof stubFetch>;

function formWith(file: File | null) {
  const formData = new FormData();
  if (file) formData.set("file", file);
  return formData;
}

const photo = (type = "image/jpeg") => new File([new Uint8Array(2048)], "photo.jpg", { type });

describe("uploadImageAction", () => {
  beforeEach(() => {
    fakeRequest.reset();
    fakeRequest.cookies.set(ACCESS_COOKIE, "acces");
    fetchMock = stubFetch();
    vi.mocked(getCurrentUser).mockResolvedValue(
      makeUser({ permissions: ["dashboard:read", "media:upload"] }),
    );
  });

  it("envoie l'image en multipart et renvoie son adresse", async () => {
    fetchMock.mockResolvedValue(jsonResponse(MEDIA, 201));

    await expect(uploadImageAction("fr", formWith(photo()))).resolves.toEqual({
      ok: true,
      message: "Image envoyée.",
      url: MEDIA.url,
    });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/api/v1/admin/media");
    expect(init?.method).toBe("POST");
    expect(init?.body).toBeInstanceOf(FormData);
    expect((init?.body as FormData).get("file")).toBeInstanceOf(File);
    // fetch pose lui-même l'en-tête multipart et sa frontière.
    expect(init?.headers).not.toHaveProperty("Content-Type");
    expect(init?.headers).toHaveProperty("Authorization", "Bearer acces");
  });

  it("revérifie le fichier sans appeler l'API", async () => {
    await expect(uploadImageAction("fr", formWith(null))).resolves.toEqual({
      ok: false,
      message: "Choisissez une image.",
    });
    await expect(uploadImageAction("fr", formWith(photo("image/gif")))).resolves.toEqual({
      ok: false,
      message: "Choisissez une image JPEG, PNG ou WebP.",
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("explique que l'envoi n'est pas encore disponible (501)", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        {
          error: {
            code: "fonctionnalite_a_venir",
            message: "Cette fonctionnalité est en cours de développement.",
            details: { palier: "P05" },
          },
        },
        501,
      ),
    );

    await expect(uploadImageAction("fr", formWith(photo()))).resolves.toEqual({
      ok: false,
      message:
        "L'envoi d'images n'est pas encore disponible sur le serveur. En attendant, collez l'adresse de l'image.",
    });
  });

  it("affiche tel quel un refus du backend", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        {
          error: {
            code: "fichier_trop_volumineux",
            message: "Le fichier envoyé est trop volumineux.",
            details: {},
          },
        },
        413,
      ),
    );

    await expect(uploadImageAction("fr", formWith(photo()))).resolves.toMatchObject({
      ok: false,
      message: "Le fichier envoyé est trop volumineux.",
    });
  });

  it("refuse un compte sans media:upload", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(makeUser({ permissions: ["events:read"] }));

    await expect(uploadImageAction("fr", formWith(photo()))).resolves.toEqual({
      ok: false,
      message: "Votre compte n'a pas le droit de faire cette action.",
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
