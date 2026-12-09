# checkout-flow-store

Monorepo for the checkout flow store, built with pnpm workspaces.

## Workspaces

- `apps/web` — React + Vite + TypeScript frontend
- `apps/api` — NestJS + TypeScript backend

## Getting Started

```bash
pnpm install
pnpm dev
```

## Scripts

| Script | Description |
|--------|-------------|
| `pnpm dev` | Run web dev server and API in dev mode |
| `pnpm build` | Build both workspaces |
| `pnpm test` | Run tests for all workspaces |
| `pnpm lint` | Lint all workspaces |

See [AGENTS.md](./AGENTS.md) for detailed commands, testing guidelines, project structure, code style, git workflow, and boundaries.

## License

UNLICENSED
