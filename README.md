# Guinea IA Hub — Frontend

Plateforme web de la communauté Guinea IA. Next.js 16 (App Router), TypeScript, Tailwind CSS, shadcn/ui.

## Démarrer

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Scripts

| Commande            | Rôle                     |
| ------------------- | ------------------------ |
| `npm run dev`       | Serveur de développement |
| `npm run lint`      | Vérifie le code          |
| `npm run typecheck` | Vérifie les types        |
| `npm run format`    | Formate le code          |
| `npm run build`     | Build de production      |

## Structure

```
src/
├─ app/          → les URLs du site. Des pages courtes qui assemblent, sans logique.
├─ features/     → un dossier par sujet (événements, actualités…). Le travail quotidien.
├─ core/         → le moteur générique (formulaires, tableaux, listes, API, droits). Modifié avec précaution.
├─ components/   → ui/ (shadcn, généré) et layout/ (header, footer, sidebar).
├─ config/       → réglages : nom du site, menus, modules actifs.
└─ lib/          → petits utilitaires.
```

## Règles de l'équipe

1. Les pages de `app/` assemblent, elles ne calculent pas.
2. Une fonctionnalité n'importe jamais une autre fonctionnalité.
3. On ne rend quelque chose générique qu'à partir de deux cas réels.
4. Toute modification de `core/` passe par une relecture.

## Conventions

- URLs en français (`/evenements`), code en anglais (`features/events`).
- Fichiers en kebab-case (`event-card.tsx`), composants en PascalCase (`EventCard`).
- Branches : `feat/…`, `fix/…`, `chore/…`. Commits : `feat: …`, `fix: …`, `chore: …`.
- Une branche par tâche, une pull request relue avant chaque fusion dans `main`.
