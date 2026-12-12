import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      // Les tests tournent hors de React Server Components : le marqueur ne doit pas y lever d'erreur.
      "server-only": fileURLToPath(new URL("./node_modules/server-only/empty.js", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    env: {
      NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
      NEXT_PUBLIC_API_URL: "http://localhost:8000/api",
      MOCK_MODULES: "*",
      TRUSTED_PROXY_COUNT: "1",
    },
    include: ["src/**/*.test.{ts,tsx}"],
    server: {
      deps: {
        inline: ["next-intl"],
      },
    },
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/components/ui/**",
        "**/*.d.ts",
        "**/mock.ts",
        "src/app/**/page.tsx",
        "src/app/**/layout.tsx",
        "src/proxy.ts",
        "src/test/**",
        "src/**/*.test.{ts,tsx}",
      ],
      thresholds: { lines: 95, branches: 95, functions: 95, statements: 95 },
    },
  },
});
