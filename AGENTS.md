# checkout-flow-store

Monorepo (pnpm workspaces) containing a React + Vite frontend and a NestJS API. TypeScript strict mode throughout.

## Commands

- `pnpm install` — install workspace dependencies
- `pnpm dev` — run web dev server and API in dev mode
- `pnpm build` — build both workspaces
- `pnpm test` — run tests for all workspaces
- `pnpm lint` — lint all workspaces
- `pnpm --filter web dev` — run web dev server only
- `pnpm --filter api start:dev` — run API in watch mode only

### Web
- `pnpm --filter web dev` — start Vite dev server
- `pnpm --filter web build` — production build
- `pnpm --filter web preview` — preview production build
- `pnpm --filter web test` — run tests
- `pnpm --filter web lint` — run ESLint

### API
- `pnpm --filter api start:dev` — start NestJS in watch mode
- `pnpm --filter api build` — production build
- `pnpm --filter api start:prod` — start production build
- `pnpm --filter api test` — run tests
- `pnpm --filter api lint` — run ESLint

## Testing

- Tests are colocated next to the code they cover (`*.spec.ts` / `*.spec.tsx`).
- Always write a failing test before implementing any feature or fix (TDD).
- Run `pnpm test` to execute the full test suite across workspaces.
- Keep tests isolated; do not share mutable state between test cases.
- No business logic may be added without corresponding tests.

## Project Structure

```
checkout-flow-store/
├── .gitignore
├── .env.example
├── AGENTS.md
├── package.json
├── pnpm-workspace.yaml
├── README.md
└── tsconfig.json
├── apps/
│   ├── web/          # React + Vite + TypeScript frontend
│   └── api/          # NestJS + TypeScript backend
```

- `apps/web` contains the frontend application source under `apps/web/src`.
- `apps/api` contains the backend application source under `apps/api/src`.
- Root configuration applies to all workspaces.

## Code Style

- TypeScript strict mode is mandatory (`strict: true` in tsconfig).
- Prefer `const` over `let`; avoid `any` — use explicit types or `unknown`.
- Use 2-space indentation, double quotes, trailing commas, semicolons.
- Run prettier/ESLint before committing (workspace lint scripts).
- Files are written in English only (comments, identifiers, messages).

## Git Workflow

- Branch from `main` for each feature or fix (`git checkout -b <branch>`).
- Commit often with conventional commits (e.g. `feat:`, `fix:`, `chore:`).
- Run `pnpm lint` and `pnpm test` before opening a pull request.
- Never commit `node_modules`, `dist`, `build`, `.env` files (see `.gitignore`).
- Squash or rebase feature branches before merging into `main`.

## Boundaries

- Always write a failing test first before implementing any feature or fix.
- Never store PAN (Primary Account Number) or CVV values in logs, database, environment variables, or any persistent storage.
- Never use `synchronize: true` in database/ORM configuration; schema changes must be managed explicitly via migrations.
- Do not add business logic outside `apps/web` or `apps/api` source directories.
- Do not modify files outside the repository root.
