# Guinea AI Hub — Frontend

Plateforme web de la communauté Guinea AI. Next.js 16 (App Router), TypeScript, Tailwind CSS, shadcn/ui.

## Démarrer

Node 22 (`nvm use`).

```bash
npm install
cp .env.example .env.local
npm run dev
```

Le site répond sur `http://localhost:3000/fr`.

## Variables d'environnement

Elles sont validées par `src/lib/env.ts` (zod). Le build s'arrête si l'une manque ou est invalide.

Les modules passent des données simulées à l'API un par un, dès que le backend les livre : il suffit
de retirer le module de `MOCK_MODULES`. Les événements sont déjà branchés sur l'API ; sans backend
lancé en local, mettre `MOCK_MODULES=*`.

| Variable               | Rôle                                                                                       |
| ---------------------- | ------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL` | URL publique du site (métadonnées, liens)                                                  |
| `NEXT_PUBLIC_API_URL`  | URL de l'API backend                                                                       |
| `MOCK_MODULES`         | Modules encore sur données simulées : `news,home`, `*` pour tous, vide pour aucun          |
| `TRUSTED_PROXY_COUNT`  | Proxys de confiance devant Next (voir plus bas) : `0` en local, `1` derrière un seul Nginx |

`TRUSTED_PROXY_COUNT` protège les quotas du backend (10 connexions par minute et par IP). Next transmet
au backend l'IP du visiteur lue dans `X-Forwarded-For`. Or le début de cet en-tête est écrit par le
client, qui peut y mettre n'importe quoi. Seules les adresses ajoutées à la fin par nos propres proxys
sont fiables, d'où ce nombre. Avec `0`, aucune IP n'est transmise. Une valeur trop grande rend le quota
contournable ; une valeur trop petite fait partager un même quota à tous les visiteurs.

## Scripts

| Commande                | Rôle                                       |
| ----------------------- | ------------------------------------------ |
| `npm run dev`           | Serveur de développement                   |
| `npm run lint`          | ESLint, règles Next et SonarJS             |
| `npm run typecheck`     | Vérifie les types                          |
| `npm run format`        | Formate le code                            |
| `npm run format:check`  | Vérifie le formatage                       |
| `npm test`              | Tests unitaires (Vitest) en mode watch     |
| `npm run test:coverage` | Tests unitaires et couverture (seuil 95 %) |
| `npm run test:e2e`      | Tests de fumée Playwright                  |
| `npm run dup`           | Duplication (jscpd, seuil 1 %)             |
| `npm run build`         | Build de production                        |

Avant d'ouvrir une PR :

```bash
npm run format:check && npm run lint && npm run typecheck && npm run test:coverage && npm run dup && npm run build
```

## Structure

```
messages/        → les textes de l'interface (fr.json).
e2e/             → tests de fumée Playwright.
src/
├─ app/[locale]/ → les URLs du site. Des pages courtes qui assemblent, sans logique.
├─ features/     → un dossier par sujet (événements, actualités…). Le travail quotidien.
├─ core/         → le moteur générique (formulaires, tableaux, listes, API, droits). Modifié avec précaution.
├─ components/   → ui/ (shadcn, généré) et layout/ (header, footer, sidebar).
├─ config/       → réglages : nom du site, menus, modules actifs.
├─ i18n/         → routage /fr, navigation et chargement des messages (next-intl).
├─ lib/          → petits utilitaires.
├─ test/         → helpers de test (renderWithProviders).
└─ proxy.ts      → redirige vers /fr (le middleware s'appelle proxy dans Next 16).
```

## Règles de l'équipe

1. Les pages de `app/` assemblent, elles ne calculent pas.
2. Une fonctionnalité n'importe jamais une autre fonctionnalité.
3. On ne rend quelque chose générique qu'à partir de deux cas réels.
4. Toute modification de `core/` passe par une relecture.

5. On navigue uniquement avec `@/i18n/navigation` (`Link`, `redirect`, `useRouter`, `usePathname`), jamais avec `next/link` ou `next/navigation`. ESLint le vérifie.
6. Aucun texte d'interface en dur : tout passe par `messages/fr.json`.

## Conventions

- URLs en français, toujours préfixées par la langue (`/fr/evenements`), code en anglais (`features/events`).
- Fichiers en kebab-case (`event-card.tsx`), composants en PascalCase (`EventCard`).
- Branches : `feat/…`, `fix/…`, `chore/…`, créées depuis `staging`.
- Commits : `feat`, `fix`, `chore`, `docs`, `test`, `refactor` (vérifiés par commitlint).
- Une branche par tâche, une pull request relue avant chaque fusion dans `staging`.
- `src/components/ui/` est généré par `npx shadcn add`, on ne le modifie pas à la main.
