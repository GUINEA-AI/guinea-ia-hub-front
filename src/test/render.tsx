import { render, type RenderOptions } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactElement } from "react";
import { ThemeProvider } from "@/components/providers/theme-provider";
import messages from "../../messages/fr.json";

function Providers({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <NextIntlClientProvider locale="fr" messages={messages}>
      <ThemeProvider>{children}</ThemeProvider>
    </NextIntlClientProvider>
  );
}

export function renderWithProviders(ui: ReactElement, options?: Omit<RenderOptions, "wrapper">) {
  return render(ui, { wrapper: Providers, ...options });
}
