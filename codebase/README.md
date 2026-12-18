# Project template

Bare + **production-ready** scaffold from **360GH** — Next.js 16, Tailwind 4, shadcn/ui, Ky, Drizzle, TanStack Query, server cache, auth, and validated env.

Copy into a new repo root or use as reference. See [`SETUP.md`](SETUP.md) for install steps and [`PRODUCTION.md`](PRODUCTION.md) for caching, auth, and deploy.

## Stack

| Layer | Choice |
|-------|--------|
| Framework | Next.js 16 (App Router, `cacheComponents`) |
| Language | TypeScript 5 (strict) |
| Styling | Tailwind CSS 4 + shadcn (`radix-lyra`) |
| HTTP client | Ky → `/api` with typed envelope |
| HTTP server | Route handlers + Zod + `AppError` |
| Server cache | `"use cache"` + `cacheTag` / `revalidateTag` |
| Client cache | TanStack Query v5 + invalidation on mutate |
| Database | Drizzle ORM + PostgreSQL |
| Auth | JWT session cookie (`jose`) + `proxy.ts` gate |
| Validation | Zod v4 + `@t3-oss/env-nextjs` |

## Quick start

```bash
cp -r template/* ./my-app/ && cd my-app
pnpm install
cp .env.example .env
pnpm db:push
pnpm dev
```

## Folder layout

```
app/
  api/                    # REST handlers
  loading.tsx             # Route loading UI
  error.tsx               # Error boundary
  not-found.tsx           # 404
components/
  feedback/               # showToast wrapper
  providers/              # React Query + toast
  shared/                 # PageLoading, etc.
  ui/                     # shadcn primitives
hooks/
  queries/                # useQuery hooks
  mutations/              # useMutation + invalidate
lib/
  api/                    # Ky client, envelope, route helpers
  auth/                   # Session JWT cookie
  constants/              # Query keys, cache tags
  db/                     # Drizzle client + schema
  validators/             # Zod DTOs
server/
  cache/                  # revalidateTag helpers
  db/                     # Raw DB access
  db/cached/              # "use cache" read layer
proxy.ts                  # Auth request gate
drizzle/                  # SQL migrations
```

## Production highlights

- **Server reads:** `listExamplesCached()` in `server/db/cached/`
- **Cache bust:** `invalidateExamplesCache()` after POST in `app/api/examples/route.ts`
- **Client sync:** `useCreateExample` invalidates `exampleKeys.lists()`
- **Auth:** `lib/auth/session.ts` + protected routes via `proxy.ts`
- **Security headers:** `next.config.ts`
- **Resilience:** `app/error.tsx`, `app/loading.tsx`, `showToast` on mutations

Full details: [`PRODUCTION.md`](PRODUCTION.md).

## Conventions

- Path alias `@/*` → project root
- API: `{ success, data }` or `{ success: false, error }`
- IDs: `generateId()` + `idSchema`
- shadcn: `pnpm dlx shadcn@latest add <component>`

## Next.js 16

Read `node_modules/next/dist/docs/` before changing caching, middleware, or routing APIs.
