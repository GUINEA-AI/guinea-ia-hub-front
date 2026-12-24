import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { stubFetch } from "@/test/api";
import { VISITOR_IP } from "@/test/auth";
import { jsonResponse } from "@/test/factories";
import { fakeRequest } from "@/test/request";
import { readClientIp } from "@/core/auth/session";
import { submitPublicForm } from "./public-action";
import { publicFormShape } from "./public-form-schema";

vi.mock("next/headers", () => import("@/test/request").then((m) => m.nextHeaders));
vi.mock("next-intl/server", () => import("@/test/request").then((m) => m.intlServer));
vi.mock("@/core/auth/session", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/core/auth/session")>();
  return { ...actual, readClientIp: vi.fn(actual.readClientIp) };
});

const schema = z.object({ name: z.string().min(2, "required"), ...publicFormShape });
const submit = (values: unknown) =>
  submitPublicForm({ locale: "fr", schema, values, errorsNamespace: "Join.errors", path: "/v1/x" });

let fetchMock: ReturnType<typeof stubFetch>;

describe("submitPublicForm", () => {
  beforeEach(() => {
    fakeRequest.reset();
    fakeRequest.headers.set("x-forwarded-for", VISITOR_IP);
    fetchMock = stubFetch();
  });

  it("envoie la demande avec l'IP du visiteur, sans les champs invisibles vides", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ message: "Bien reçu." }, 201));

    await expect(submit({ name: "Awa", website: "", captchaToken: "jeton" })).resolves.toEqual({
      ok: true,
      message: "Bien reçu.",
    });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/api/v1/x");
    expect(JSON.parse(String(init?.body))).toEqual({ name: "Awa", captchaToken: "jeton" });
    expect(init?.headers).toMatchObject({ "X-Forwarded-For": VISITOR_IP });
  });

  it("revalide le formulaire sans appeler l'API", async () => {
    await expect(submit({ name: "", website: "", captchaToken: "" })).resolves.toEqual({
      ok: false,
      message: "Certains champs sont à corriger.",
      fieldErrors: { name: "Ce champ est obligatoire." },
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("affiche les refus du backend tels quels", async () => {
    const message = "Une demande est déjà en cours d'examen pour cette adresse e-mail.";
    fetchMock.mockResolvedValue(jsonResponse({ error: { code: "conflit", message } }, 409));

    await expect(submit({ name: "Awa", website: "", captchaToken: "" })).resolves.toEqual({
      ok: false,
      message,
      fieldErrors: {},
    });
  });

  it("donne un message générique quand l'API ne répond pas", async () => {
    fetchMock.mockRejectedValue(new TypeError("réseau"));

    await expect(submit({ name: "Awa", website: "", captchaToken: "" })).resolves.toEqual({
      ok: false,
      message: "L'envoi n'a pas abouti. Réessayez dans un instant.",
    });
  });

  it("laisse remonter les autres erreurs", async () => {
    vi.mocked(readClientIp).mockRejectedValueOnce(new RangeError("bogue"));
    await expect(submit({ name: "Awa", website: "", captchaToken: "" })).rejects.toBeInstanceOf(
      RangeError,
    );
  });
});
