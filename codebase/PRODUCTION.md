# Production readiness

How this template handles caching, auth, errors, and deployment — mirroring patterns from **360GH**.

## Two-layer caching

| Layer | Where | When to use |
|-------|-------|-------------|
| **Server (Next.js)** | `server/db/cached/*.ts` | Read-heavy DB queries in route handlers |
| **Client (React Query)** | `hooks/queries/*.ts` | Browser data fetching + optimistic UI |

### Server cache (`"use cache"`)

```ts
// server/db/cached/examples.ts
export async function listExamplesCached() {
  "use cache"
  cacheTag(cacheTags.examples)
  cacheLife("minutes")
  return listExamples()
}
```

- Tag registry: `lib/constants/cache-tags.ts`
- Invalidation: `server/cache/invalidate.ts` → `revalidateTag(tag, { expire: 0 })`
- Call `invalidateExamplesCache()` after every **write** (POST/PATCH/DELETE)

Requires `cacheComponents: true` in `next.config.ts`.

### Client cache (TanStack Query)

- Defaults: `lib/constants/query-cache.ts` (`staleTime: 30s`, `gcTime: 5m`)
- Keys: `lib/constants/query-keys.ts` (factory pattern)
- After mutations: `queryClient.invalidateQueries({ queryKey: exampleKeys.lists() })`
- List queries: use `placeholderData: keepPreviousData` for smooth pagination

**Rule:** Server cache reduces DB load; client cache reduces network calls. Invalidate both on writes (server tag + client query key).

---

## Auth & request gate

| File | Role |
|------|------|
| `lib/auth/session.ts` | Create/read/clear JWT session cookie |
| `lib/auth/session-token.ts` | Verify token (used by `proxy.ts`) |
| `proxy.ts` | Redirect unauthenticated users; 401 for API |

Production cookie flags (in `createSession`):

- `httpOnly: true`
- `secure: true` when `NODE_ENV === "production"`
- `sameSite: "lax"`

Protected API routes should also call `requireSession()` as a second line of defense.

Public paths are listed in `proxy.ts` (`PUBLIC_PAGE_PATHS`, `PUBLIC_API_PATHS`).

---

## API production patterns

1. **Validate input** — Zod schemas in `lib/validators/`
2. **Throw `AppError`** — predictable status codes from `lib/errors/app-error.ts`
3. **Catch with `handleApiError`** — never leak stack traces to clients
4. **Return envelope** — `jsonSuccess(data)` / `jsonSuccess(data, meta, 201)`
5. **Invalidate cache** — after mutations, call `invalidate*Cache()` before responding

```ts
export async function POST(request: Request) {
  try {
    const body = createExampleSchema.parse(await request.json())
    const row = await createExample(body)
    invalidateExamplesCache()
    return jsonSuccess(row, undefined, 201)
  } catch (error) {
    return handleApiError(error)
  }
}
```

---

## Mutations (client)

`hooks/mutations/use-example-mutations.ts` demonstrates:

- `apiRequest` for typed POST
- `showToast` feedback (`toast` | `none`)
- `queryClient.invalidateQueries` on success
- Normalized errors via `isApiClientError`

---

## UI resilience

| File | Purpose |
|------|---------|
| `app/loading.tsx` | Route-level loading skeleton |
| `app/error.tsx` | Client error boundary with retry |
| `app/not-found.tsx` | 404 page |
| `components/shared/page-loading.tsx` | Reusable loading state |
| `components/feedback/show-toast.ts` | Sonner toast wrapper |

---

## Security (built-in)

`next.config.ts` sets:

- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` (camera/mic/geo disabled)

Env vars validated at boot via `@t3-oss/env-nextjs` (`lib/env.ts`). Set `SKIP_ENV_VALIDATION=true` only during image build if needed.

---

## Database (production)

| Environment | Command |
|-------------|---------|
| Development | `pnpm db:push` |
| Production | `pnpm db:generate` → review SQL → `pnpm db:migrate` |

Never run `db:push` against production. Commit `drizzle/*.sql` migrations to version control.

Connection pooling: `lib/db/index.ts` uses `postgres` with `max: 10` — tune per deploy target.

---

## Build & deploy checklist

```bash
# 1. Set production env
NODE_ENV=production
DATABASE_URL=...
AUTH_SECRET=<32+ random chars>

# 2. Migrate
pnpm db:migrate

# 3. Build
pnpm typecheck
pnpm lint
pnpm build

# 4. Start
pnpm start
```

### Pre-deploy verification

- [ ] `AUTH_SECRET` is unique per environment
- [ ] `DATABASE_URL` points to production DB with SSL if required
- [ ] Migrations applied (`db:migrate`, not `db:push`)
- [ ] `cacheComponents: true` in next config
- [ ] Write routes call cache invalidation
- [ ] Sensitive API routes use `requireSession()`
- [ ] `.env` not committed (see `.gitignore`)

---

## Extending cache to new resources

1. Add tag(s) in `lib/constants/cache-tags.ts`
2. Create `server/db/cached/<resource>.ts` with `"use cache"`
3. Add `invalidate<Resource>Cache()` in `server/cache/invalidate.ts`
4. Use cached reads in GET routes; invalidate on writes
5. Add query keys + `invalidateQueries` in mutation hooks
