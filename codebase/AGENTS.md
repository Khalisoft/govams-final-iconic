<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## UI conventions

- Add shadcn components with `pnpm dlx shadcn@latest add <name>`.
- Generate entity IDs with `generateId()` from `lib/id.ts`. Validate IDs with `idSchema`.
- Use `cn()` from `lib/utils.ts` for class names.

## API conventions

- Server routes return `jsonSuccess(data)` or use `handleApiError(error)`.
- Client hooks call `apiRequest()` from `lib/api/client.ts`.
- Register endpoints in `lib/api/endpoints.ts`.

## Caching conventions

- Read paths: `server/db/cached/<resource>.ts` with `"use cache"`.
- Write paths: call `invalidate*Cache()` from `server/cache/invalidate.ts`.
- Client mutations: `queryClient.invalidateQueries` for matching query keys.

## Auth conventions

- Session helpers: `lib/auth/session.ts`
- Request gate: `proxy.ts` (remove demo public paths before production)
- Protected routes: call `requireSession()` in API handlers
