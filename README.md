# GovAMS

**Government Asset Management System** for Katsina State (KATDICT). GovAMS is a web platform for registering, tracking, maintaining, transferring, and auditing public assets, with role-based access and an AI assistant (Pulse) for asset search and decision support.

**Live deployment:** [https://govams.org.ng](https://govams.org.ng)

## Project

**Iconic University**

**Design and Implementation of an AI-Enhanced Government Ministry, Department, and Agency Asset and Inventory Management System (GovAMS)**

A case study of the Katsina State Directorate of Information and Communication Technology (KATDICT).

A final year project report submitted in partial fulfilment of the requirements for the award of the degree of Bachelor of Science (B.Sc.) in Software Engineering.

| | |
|---|---|
| Submitted by | Muhammad Khalilullah Uthman |
| Matric number | 2410401300005 |
| Supervised by | Dr. Abimbola Basiru Owolabi |
| Department | Department of Software Engineering |
| Institution | Iconic University, Sokoto, Nigeria |
| Date | November 2026 |

## Sample admin login

Use these credentials on the live site, or on a local server after seeding the database, to test the system as an administrator.

| Field | Value |
|-------|--------|
| Email | `admin@katdict.gov.ng` |
| Password | `GovAMS2026!` |
| Role | System Administrator |

The seed also creates three more accounts with the same password, so you can try other roles:

| Email | Name | Role |
|-------|------|------|
| `depthead@katdict.gov.ng` | Amina Yakubu | Department Head |
| `officer@katdict.gov.ng` | John Musa | Field Officer |
| `auditor@katdict.gov.ng` | Fatima Bello | Auditor |

## What's in this folder

| Item | Path |
|------|------|
| Project documentation | [`GovAMS Final Project Report - Final Version.docx`](GovAMS%20Final%20Project%20Report%20-%20Final%20Version.docx) |
| Presentation | [`GovAMS_Presentation_Updated.pptx`](GovAMS_Presentation_Updated.pptx) |
| Application source | [`codebase/`](codebase/) |

The report is the written project documentation. The PowerPoint is the project presentation. The application itself lives in `codebase/`.

## Codebase

The app is a Next.js 16 (App Router) project in TypeScript.

| Layer | Choice |
|-------|--------|
| Framework | Next.js 16, React 19 |
| Styling | Tailwind CSS 4, shadcn/ui |
| Data | Drizzle ORM, PostgreSQL |
| Client data | TanStack Query |
| Auth | JWT session cookie (`jose`) |
| Validation | Zod |

Main areas of the app:

- **Dashboard** — asset health, cost trends, and recent records
- **Assets** — registration, custody, QR labels, and detail history
- **Transfers** — movement between units and custodians
- **Maintenance** — requests, status, and cost
- **Disposal** — multi-step authorization
- **Reports** — audit exports
- **Pulse** — AI command center for asset questions
- **Settings** — users, roles, and departments

Further notes inside the app folder: [`codebase/SETUP.md`](codebase/SETUP.md) and [`codebase/PRODUCTION.md`](codebase/PRODUCTION.md).

## Run it locally

You need:

- Node.js 20.9 or newer
- [pnpm](https://pnpm.io/installation)
- PostgreSQL

From the repository root:

```bash
cd codebase
pnpm install
```

Create `codebase/.env`:

```bash
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/govams
AUTH_SECRET=replace-with-a-random-string-at-least-32-chars
```

`DATABASE_URL` must point at a database you can write to. `AUTH_SECRET` must be at least 32 characters. Create the database first if it does not exist:

```bash
createdb govams
```

Then apply the schema, load sample data (including the admin account above), and start the dev server:

```bash
pnpm db:push
pnpm db:seed
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with `admin@katdict.gov.ng` / `GovAMS2026!`.

### Other scripts

| Command | Purpose |
|---------|---------|
| `pnpm dev` | Development server |
| `pnpm build` | Production build |
| `pnpm start` | Serve the production build |
| `pnpm db:push` | Push the Drizzle schema (development) |
| `pnpm db:seed` | Load departments, assets, and demo users |
| `pnpm db:studio` | Open Drizzle Studio |
| `pnpm typecheck` | TypeScript check |
| `pnpm lint` | ESLint |

Image uploads are optional. To enable them, also set `CDN_LINNG_API_URL`, `CDN_LINNG_API_KEY`, `CDN_LINNG_PUBLIC_BASE`, and `NEXT_PUBLIC_CDN_BASE` in `.env`. The rest of the app runs without those.
