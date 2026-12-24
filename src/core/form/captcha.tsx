"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { publicEnv } from "@/lib/public-env";

// Widget du captcha (Turnstile ou hCaptcha), chargé seulement s'il est configuré. Le jeton obtenu
// part avec le formulaire ; le backend le vérifie avec sa clé secrète.

type Widget = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: Widget;
    hcaptcha?: Widget;
  }
}

const SCRIPTS = {
  turnstile: "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit",
  hcaptcha: "https://js.hcaptcha.com/1/api.js?render=explicit&hl=fr",
} as const;

type Provider = keyof typeof SCRIPTS;

const loading = new Map<Provider, Promise<Widget>>();

/** Charge le script du fournisseur une seule fois par page. */
function loadWidget(provider: Provider): Promise<Widget> {
  const existing = loading.get(provider);
  if (existing) return existing;
  const promise = new Promise<Widget>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPTS[provider];
    script.async = true;
    script.onload = () => {
      const widget = window[provider];
      if (widget) resolve(widget);
      else reject(new Error(`Captcha ${provider} indisponible`));
    };
    script.onerror = () => reject(new Error(`Captcha ${provider} injoignable`));
    document.head.append(script);
  });
  loading.set(provider, promise);
  return promise;
}

type CaptchaProps = {
  /** Jeton obtenu, ou chaîne vide quand il expire. */
  onToken: (token: string) => void;
};

/**
 * Captcha du formulaire. Sans fournisseur configuré, ne rend rien. Un jeton ne sert qu'une fois :
 * le formulaire remonte le composant (nouvelle `key`) après chaque envoi refusé.
 */
export function Captcha({ onToken }: Readonly<CaptchaProps>) {
  const t = useTranslations("Forms");
  const container = useRef<HTMLDivElement>(null);
  const provider = publicEnv.NEXT_PUBLIC_CAPTCHA_PROVIDER;
  const siteKey = publicEnv.NEXT_PUBLIC_CAPTCHA_SITE_KEY;
  const callback = useRef(onToken);
  // Dernière version du rappel, sans relancer le widget à chaque rendu du formulaire.
  useEffect(() => {
    callback.current = onToken;
  }, [onToken]);

  useEffect(() => {
    if (provider === "none" || !container.current) return;
    const element = container.current;
    let widgetId: string | undefined;
    let widget: Widget | undefined;
    let cancelled = false;
    loadWidget(provider)
      .then((loaded) => {
        if (cancelled) return;
        widget = loaded;
        widgetId = loaded.render(element, {
          sitekey: siteKey,
          language: "fr",
          callback: (token: string) => callback.current(token),
          "expired-callback": () => callback.current(""),
        });
      })
      // Script bloqué : le backend refusera l'envoi avec un message clair (400).
      .catch(() => undefined);
    return () => {
      cancelled = true;
      if (widget && widgetId !== undefined) widget.remove(widgetId);
    };
  }, [provider, siteKey]);

  if (provider === "none") return null;
  return <div ref={container} role="group" aria-label={t("captcha")} className="min-h-[65px]" />;
}
