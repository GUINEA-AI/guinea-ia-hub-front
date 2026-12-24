import { NextIntlClientProvider } from "next-intl";
import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "@/test/render";
import messages from "../../../messages/fr.json";

const env = vi.hoisted(() => ({
  NEXT_PUBLIC_CAPTCHA_PROVIDER: "none" as "none" | "turnstile" | "hcaptcha",
  NEXT_PUBLIC_CAPTCHA_SITE_KEY: "",
}));
vi.mock("@/lib/public-env", () => ({ publicEnv: env }));

async function freshCaptcha() {
  vi.resetModules();
  return (await import("./captcha")).Captcha;
}

/** Le script ajouté par le widget, chargé (ou en échec) à la demande du test. */
function lastScript() {
  const scripts = document.head.querySelectorAll("script");
  return scripts[scripts.length - 1];
}

describe("Captcha", () => {
  afterEach(() => {
    document.head.querySelectorAll("script").forEach((script) => script.remove());
    delete window.turnstile;
    delete window.hcaptcha;
    env.NEXT_PUBLIC_CAPTCHA_PROVIDER = "none";
  });

  it("ne rend rien sans captcha configuré", async () => {
    const Captcha = await freshCaptcha();
    renderWithProviders(<Captcha onToken={vi.fn()} />);
    expect(screen.queryByRole("group")).not.toBeInTheDocument();
    expect(document.head.querySelector("script")).toBeNull();
  });

  it("charge Turnstile, transmet le jeton puis son expiration, et retire le widget", async () => {
    env.NEXT_PUBLIC_CAPTCHA_PROVIDER = "turnstile";
    env.NEXT_PUBLIC_CAPTCHA_SITE_KEY = "0x4AAA";
    const render_ = vi.fn<(element: HTMLElement, options: Record<string, unknown>) => string>(
      () => "w1",
    );
    const remove = vi.fn();
    const onToken = vi.fn();
    const Captcha = await freshCaptcha();
    const { unmount } = renderWithProviders(<Captcha onToken={onToken} />);

    expect(screen.getByRole("group", { name: "Vérification anti-robot" })).toBeInTheDocument();
    expect(lastScript().src).toContain("challenges.cloudflare.com/turnstile");
    window.turnstile = { render: render_, remove };
    await act(async () => lastScript().onload?.(new Event("load")));

    const options = render_.mock.calls[0][1];
    expect(options).toMatchObject({ sitekey: "0x4AAA", language: "fr" });
    (options.callback as (token: string) => void)("jeton");
    (options["expired-callback"] as () => void)();
    expect(onToken.mock.calls).toEqual([["jeton"], [""]]);

    unmount();
    expect(remove).toHaveBeenCalledWith("w1");
  });

  it("charge hCaptcha une seule fois et ignore un script en échec", async () => {
    env.NEXT_PUBLIC_CAPTCHA_PROVIDER = "hcaptcha";
    env.NEXT_PUBLIC_CAPTCHA_SITE_KEY = "site";
    const Captcha = await freshCaptcha();
    const first = render(<Captcha onToken={vi.fn()} />, { wrapper: Wrapper });
    render(<Captcha onToken={vi.fn()} />, { wrapper: Wrapper });

    expect(document.head.querySelectorAll("script")).toHaveLength(1);
    expect(lastScript().src).toContain("js.hcaptcha.com");
    // Script chargé mais widget absent : rien n'est rendu, sans erreur.
    await act(async () => lastScript().onload?.(new Event("load")));
    first.unmount();
  });

  it("ignore un script injoignable", async () => {
    env.NEXT_PUBLIC_CAPTCHA_PROVIDER = "turnstile";
    env.NEXT_PUBLIC_CAPTCHA_SITE_KEY = "site";
    const Captcha = await freshCaptcha();
    const view = renderWithProviders(<Captcha onToken={vi.fn()} />);
    await act(async () => lastScript().onerror?.(new Event("error")));
    expect(screen.getByRole("group", { name: "Vérification anti-robot" })).toBeEmptyDOMElement();
    view.unmount();
  });
});

function Wrapper({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <NextIntlClientProvider locale="fr" messages={messages}>
      {children}
    </NextIntlClientProvider>
  );
}
