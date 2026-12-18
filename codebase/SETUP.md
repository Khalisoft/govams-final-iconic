# Setup checklist

## 1. Install

```bash
pnpm install
cp .env.example .env
```

## 2. Database

```bash
pnpm db:push          # development
# pnpm db:migrate     # production (after db:generate)
```

## 3. shadcn

```bash
pnpm dlx shadcn@latest add dialog input label card table
```

Shipped: `button`, `sonner`, `tooltip`, `spinner`.

## 4. HTTP layer

| Role | File |
|------|------|
| Client | `lib/api/client.ts` |
| Endpoints | `lib/api/endpoints.ts` |
| Envelope | `lib/api/response.ts` |
| Routes | `lib/api/route-handler.ts` |

## 5. Caching (two layers)

**Server** — `server/db/cached/examples.ts`:

- `"use cache"` + `cacheTag` + `cacheLife("minutes")`
- Invalidate via `server/cache/invalidate.ts` on writes

**Client** — `hooks/queries/use-examples.ts`:

- `DEFAULT_QUERY_OPTIONS` stale/gc times
- `invalidateQueries` in `hooks/mutations/use-example-mutations.ts`

See [`PRODUCTION.md`](PRODUCTION.md) for the full pattern.

## 6. Auth

- `lib/auth/session.ts` — JWT cookie session
- `proxy.ts` — gate protected pages/APIs
- `app/api/auth/session/route.ts` — current session probe

Add login route and wire `createSession()` when ready.

## 7. UI feedback

- `components/feedback/show-toast.ts`
- `app/loading.tsx`, `app/error.tsx`, `app/not-found.tsx`

## 8. Scripts

| Script | Purpose |
|--------|---------|
| `pnpm dev` | Dev server |
| `pnpm build` | Production build |
| `pnpm typecheck` | TypeScript |
| `pnpm db:migrate` | Apply migrations (prod) |
| `pnpm db:studio` | Drizzle Studio |

## 9. Production deploy

Read [`PRODUCTION.md`](PRODUCTION.md) before going live.
