# Bashly

Private event management SaaS for Sweet 16s, Quinceañeras, Graduations, Anniversaries, and Reunions.

Hosts create and manage events with guest RSVP, song request queues, gift registries, scheduling, and Spotify integration. Guests interact via a public event page — no account required.

---

## Stack

| Layer | Technology |
|---|---|
| Web framework | Next.js 16 (App Router, Turbopack) · React 19 |
| Mobile | Expo SDK 58 (React Native 0.88) + Expo Router |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v3 + shadcn/ui (web) · NativeWind v4 (mobile) |
| Auth | Better Auth (email/password + Google) |
| Database | Drizzle ORM + Neon PostgreSQL |
| Payments | Stripe |
| Email | Resend + React Email |
| File storage | Cloudflare R2 |
| Maps | Mapbox GL JS |
| Music | Spotify Web API + iTunes Search |
| Error tracking | Sentry |
| Product analytics | PostHog |
| i18n | next-intl 4 (en · es · fr) |
| Testing | Vitest · Playwright · Storybook · axe-core |

---

## Monorepo structure

```
bashly/
├── apps/
│   ├── web/          # Next.js 16 web app
│   └── mobile/       # Expo SDK 58 React Native app
├── packages/
│   ├── api-client/   # Typed fetch wrappers for Bashly API
│   ├── tailwind-config/  # Shared Tailwind design tokens
│   ├── types/        # Shared TypeScript interfaces
│   ├── utils/        # Shared utility functions
│   └── validators/   # Shared Zod schemas
├── turbo.json
└── package.json
```

Managed with [Turborepo](https://turbo.build) and npm workspaces.

---

## Getting started

### Prerequisites

- **Node.js 24.15+ or 22.22+.** Some dev tools (jsdom 31, the ESLint JSDoc plugin) need these versions, and npm prints `EBADENGINE` warnings on older ones. CI runs Node 22 and 24. Check with `node -v`.
- **npm 11.8** (`packageManager` in the root `package.json`). Node 24 includes npm 11. The lockfile is written by npm 11, so a different npm major version rewrites `package-lock.json` on every install. Check with `npm -v`.
- A [Neon](https://neon.tech) PostgreSQL database
- A [Stripe](https://stripe.com) account
- A [Resend](https://resend.com) account
- A [Cloudflare R2](https://developers.cloudflare.com/r2) bucket
- A [Mapbox](https://mapbox.com) account (for venue maps)
- A [Spotify Developer](https://developer.spotify.com) app (for DJ playlist sync)

### Install and run

```bash
# 1. From the repo root: install every workspace's dependencies
npm install

# 2. Copy the example env file and fill in your values (keep secrets in .env.local only)
cp apps/web/.env apps/web/.env.local

# 3. Apply the database migrations (runs in apps/web)
npm run db:migrate -w @saas/web
```

Then start the apps. Use one terminal each, so Expo's QR code and prompts stay readable:

```bash
# Terminal 1: web app
cd apps/web
npm run dev                # http://127.0.0.1:3000

# Terminal 2: mobile app (optional)
cd apps/mobile
npx expo start             # scan the QR code with Expo Go, or press i / a for a simulator
```

`npm run dev` from the repo root starts both apps at once through Turborepo, but their output is mixed together.

To run the mobile app on a real phone with Expo Go:
- Point it at your Mac: create `apps/mobile/.env.local` containing `EXPO_PUBLIC_API_URL=http://<your-mac-ip>:3000`. Get the IP with `ipconfig getifaddr en0`.
- Put the phone and the Mac on the same Wi-Fi network.
- Sign in to the same Expo account on both sides: `npx expo login` on the Mac, and in Expo Go on the phone.
- If the phone can't connect, use `npx expo start --tunnel`.

> **Use `127.0.0.1`, not `localhost`.** Next.js prints `http://localhost:3000` on startup, and both addresses work, but Spotify OAuth only accepts loopback IP redirect URIs and the auth cookies are issued for `BETTER_AUTH_URL`. Opening the app on `localhost` can leave you signed out or break the Spotify connect flow. `127.0.0.1` is allowed as a dev origin in `next.config.mjs` (`allowedDevOrigins`).

### Where to run commands

Each app has its own scripts in its own `package.json`. Run a script from that app's folder, or from the repo root with `-w <workspace>`:

```bash
cd apps/web && npm run storybook          # from the app folder
npm run storybook -w @saas/web            # the same, from the repo root
```

Running `npm run storybook` from the repo root fails with `Missing script`. The root `package.json` only has the Turborepo scripts that cover every workspace.

| Task | Where | Command |
|---|---|---|
| Install dependencies | repo root | `npm install` |
| Web dev server | `apps/web` | `npm run dev` |
| Mobile dev server | `apps/mobile` | `npx expo start` |
| Build, lint and type-check everything | repo root | `npm run build` · `npm run lint` · `npm run check-types` |
| Unit and component tests | `apps/web` | `npm test` (add `-- --coverage` for a report) |
| Storybook | `apps/web` | `npm run storybook` |
| Story tests | `apps/web` | `npm run test:storybook` |
| E2E and accessibility tests | `apps/web` | `npm run test:e2e` · `npm run test:a11y` |
| Database migrations | `apps/web` | `npm run db:generate` · `npm run db:migrate` |
| Commit | repo root | `npm run commit` |

Workspace names: `@saas/web`, `@saas/mobile`, `@saas/api-client`, `@saas/types`, `@saas/utils`, `@saas/validators`, `@saas/tailwind-config`.

---

## Environment variables

All web variables live in `apps/web/.env.local` for local development. That file is git-ignored; keep real keys there and never in `apps/web/.env`, which is committed and only holds placeholders. They are validated at startup in `apps/web/src/libs/Env.ts`, so the app will not start if a required key is missing. The mobile app's only variable is `EXPO_PUBLIC_API_URL`, in `apps/mobile/.env.local`; see "Install and run".

Next.js skips `.env.local` when `NODE_ENV` is `test`. `apps/web/vitest.config.mts` loads the `.env` files itself, so Vitest and the story tests still see your local values.

In production and in Netlify deploy previews, the variables come from Netlify (see "Deployment" below), not from these files.

**Required:**

| Variable | Description |
|---|---|
| `DATABASE_URL` | Neon PostgreSQL connection string |
| `BETTER_AUTH_SECRET` | Secret key for Better Auth session signing |
| `BETTER_AUTH_URL` | Public base URL (local: `http://127.0.0.1:3000`). Defaults to that value if unset |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID (Google sign-in) |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret. Authorized redirect URI (local): `http://127.0.0.1:3000/api/auth/callback/google` |
| `RESEND_API_KEY` | Resend API key for transactional email |
| `R2_ENDPOINT` | Cloudflare R2 endpoint URL |
| `R2_ACCESS_KEY_ID` | R2 access key |
| `R2_SECRET_ACCESS_KEY` | R2 secret key |
| `R2_BUCKET_NAME` | R2 bucket name |
| `R2_PUBLIC_DOMAIN` | Public CDN domain for uploaded assets (also allow-listed for `next/image`) |
| `NEXT_PUBLIC_MAPBOX_TOKEN` | Mapbox public token (venue map display) |
| `MAPBOX_SECRET_TOKEN` | Mapbox secret token (server-side geocoding) |
| `SPOTIFY_CLIENT_ID` | Spotify app client ID |
| `SPOTIFY_REDIRECT_URI` | Spotify OAuth callback (local: `http://127.0.0.1:3000/api/streaming/spotify/callback`) |

**Optional** (not checked at startup; the related feature won't work without them):

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (billing) |
| `STRIPE_SECRET_KEY` | Stripe secret key (billing) |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret (billing) |
| `BILLING_PLAN_ENV` | `dev`, `test` or `prod` — controls which Stripe price IDs are used |
| `NEXT_PUBLIC_APP_URL` | Public app URL used in emails, invite links and Stripe redirects |
| `NEXT_PUBLIC_SENTRY_DSN` | Sentry DSN (error tracking) |
| `NEXT_PUBLIC_POSTHOG_KEY` | PostHog project key (analytics) |
| `NEXT_PUBLIC_POSTHOG_HOST` | PostHog host (defaults to `https://us.i.posthog.com`) |
| `LOGTAIL_SOURCE_TOKEN` | Better Stack (Logtail) source token for server logs |

For E2E and accessibility tests (in `.env.local` locally; GitHub secrets in CI), also set:

| Variable | Description |
|---|---|
| `E2E_TEST_USER_EMAIL` | Email of the pre-created test user |
| `E2E_TEST_USER_PASSWORD` | Password of the test user |
| `TEST_EVENT_SLUG` | Slug of a published event for guest page tests |

---

## Web app (`apps/web`)

### Route structure

```
src/app/[locale]/
├── (auth)/
│   ├── (center)/
│   │   ├── sign-in/         # Sign in
│   │   └── sign-up/         # Sign up
│   ├── dashboard/
│   │   ├── billing/         # Subscription management
│   │   ├── dj/[eventId]/    # DJ view (song queue controls)
│   │   ├── events/          # Event list
│   │   ├── events/[eventId]/          # Event overview
│   │   ├── events/[eventId]/edit/     # Edit event details
│   │   ├── events/new/      # Create event (multi-step form)
│   │   ├── organization-profile/      # Organization settings
│   │   ├── user-profile/    # Personal account settings
│   │   └── vendor/[eventId]/          # Vendor view
│   └── onboarding/
│       └── organization-selection/
├── (marketing)/
│   ├── about/
│   ├── contact/
│   ├── features/
│   ├── pricing/
│   ├── privacy/
│   └── terms/
├── (public)/
│   ├── e/[slug]/            # Guest event page (public, ISR)
│   ├── e/[slug]/rsvp-confirmed/
│   └── invite/[code]/       # Invite redemption
└── api/
    ├── auth/[...all]        # Better Auth endpoints
    ├── events/[eventId]/    # Event CRUD + sub-resources
    │   ├── invites/
    │   ├── playlist/
    │   ├── qr/
    │   ├── registry/
    │   ├── schedule/
    │   └── songs/
    ├── invites/[code]/
    ├── rsvp/[slug]/         # Guest RSVP (unauthenticated)
    ├── songs/search/        # iTunes search proxy
    ├── streaming/spotify/   # Spotify OAuth
    └── upload/presign/      # R2 presigned URL generation
```

### Feature modules (`src/features/`)

| Module | Responsibility |
|---|---|
| `auth/` | Sign-in, sign-up, session management |
| `billing/` | Stripe subscription, plan gating |
| `dashboard/` | Dashboard shell, nav, stat cards |
| `events/` | Event creation form, event detail, edit flow |
| `invites/` | Invite link generation, claim flow |
| `landing/` | Marketing homepage sections |
| `onboarding/` | Organization setup wizard |
| `registry/` | Gift registry link management |
| `rsvp/` | Guest RSVP form and confirmation |
| `songs/` | Song request queue, voting, DJ controls |
| `streaming/` | Spotify connect and playlist export |

### Scripts

Run these from `apps/web`, or from the repo root with `-w @saas/web` (for example `npm run storybook -w @saas/web`).

```bash
# Development
npm run dev              # Next.js dev server (open http://127.0.0.1:3000)
npm run start            # Serve a production build (after npm run build)

# Build
npm run build            # Production build
npm run build-stats      # Build with bundle analyzer

# Database
npm run db:generate      # Generate Drizzle migration files
npm run db:migrate       # Apply migrations (local)
npm run db:migrate:prod  # Apply migrations (production)
npm run db:studio        # Open Drizzle Studio (local)
npm run db:studio:prod   # Open Drizzle Studio (production)

# Testing
npm run test             # Vitest unit and component tests
npm run test:e2e         # All Playwright E2E tests
npm run test:e2e:create-event  # Event creation E2E only
npm run test:e2e:guest-rsvp    # Guest RSVP E2E only
npm run test:a11y        # WCAG 2.1 AA accessibility tests (all pages)
npm run test:a11y:public      # Public pages only
npm run test:a11y:dashboard   # Authenticated dashboard pages only
npm run test:guest       # Guest page smoke check

# Storybook
npm run storybook        # Storybook dev server (http://localhost:6006)
npm run storybook:build  # Build static Storybook
npm run test:storybook   # Story tests in headless Chromium (Vitest)

# Code quality
npm run lint             # ESLint
npm run lint:fix         # ESLint with auto-fix
npm run check-types      # Route types (next typegen) + TypeScript type check
```

### Next.js 16 conventions

- **Request APIs are async.** `params` and `searchParams` are Promises in pages, layouts, route handlers and `generateMetadata`, and `headers()` / `cookies()` must be awaited:

  ```typescript
  export default async function Page(props: { params: Promise<{ locale: string }> }) {
    const { locale } = await props.params;
    setRequestLocale(locale);
    // ...
  }
  ```

- **Proxy, not middleware.** Route protection and locale handling live in `src/proxy.ts` (Next.js 16 renamed `middleware.ts`; the exported function is `proxy`). It runs on the Node.js runtime; on Netlify that means no filesystem access or native addons.
- **Turbopack.** `next dev` and `next build` use Turbopack. `npm run build-stats -w @saas/web` builds with webpack instead, because `@next/bundle-analyzer` needs it for its report.
- **i18n (next-intl 4).** Call `setRequestLocale(locale)` from `next-intl/server` at the top of every page and layout under `[locale]`. Client-side navigation helpers come from `@/libs/i18nNavigation`. Message keys are type-checked against `src/locales/en.json` (see `src/types/global.d.ts`).
- **Sentry.** Server/edge setup lives in `src/instrumentation.ts`, browser setup in `src/instrumentation-client.ts`, and build options in `next.config.mjs` (`withSentryConfig` from `@sentry/nextjs/config`). In production, browser events go through the route handler at `src/app/monitoring/route.ts` (excluded from the proxy matcher) so ad-blockers don't drop them. Sentry 11 collects request and user data by default; `src/libs/sentryDataCollection.ts` keeps the stricter Sentry 10 defaults (no IP addresses, cookies, request bodies or query values) for both browser and server.

---

## Mobile app (`apps/mobile`)

Built with Expo SDK 58 (React Native 0.88, React 19.3) and Expo Router (file-based routing). Shares auth, types, validators, and API client with the web app.

### Route structure

```
app/
├── (auth)/
│   ├── sign-in.tsx
│   └── sign-up.tsx
├── (tabs)/
│   ├── index.tsx       # Home
│   └── profile.tsx     # Profile
└── index.tsx           # Root redirect
```

### Scripts

Run these from `apps/mobile`, or from the repo root with `-w @saas/mobile`.

```bash
npm run dev          # Expo dev server (same as npx expo start)
npm run ios          # Expo dev server, opening the iOS Simulator
npm run android      # Expo dev server, opening the Android Emulator
npm run web          # Expo dev server for the browser
npm run lint         # ESLint
npm run check-types  # TypeScript type check
```

Expo Go shows its own icon, so the app icon (`assets/icon.png`, plus the Android adaptive icon) only appears in development and store builds.

ESLint uses the same `@antfu/eslint-config` preset and import sorting as the web app, plus Expo's rules from `eslint-plugin-expo` (`apps/mobile/eslint.config.mjs`). CI lints both apps.

---

## Shared packages

| Package | Purpose |
|---|---|
| `@saas/api-client` | Typed fetch wrappers for all Bashly API endpoints |
| `@saas/tailwind-config` | Shared Tailwind design tokens (colors, fonts, spacing) |
| `@saas/types` | Shared TypeScript type definitions |
| `@saas/utils` | Shared utility functions |
| `@saas/validators` | Shared Zod schemas used by forms and API validation |

---

## Database

Schema is split into two files:

- `apps/web/src/models/AuthSchema.ts` — Better Auth tables (users, sessions, accounts). Managed by `@better-auth/cli generate`. Never edit manually.
- `apps/web/src/models/Schema.ts` — Bashly business tables (events, rsvps, songs, invites, registry, schedule, etc.)

After changing `Schema.ts`:

```bash
npm run db:generate -w @saas/web    # writes a migration file to apps/web/migrations
npm run db:migrate -w @saas/web     # applies it to the database in apps/web/.env.local
```

---

## Authentication

Better Auth handles all auth flows. Server-side session access:

```typescript
import { auth } from '@/libs/auth';
import { headers } from 'next/headers';

const session = await auth.api.getSession({ headers: await headers() });
```

Client-side:

```typescript
import { useSession } from '@/libs/auth-client';
const { data: session } = useSession();
```

Guest RSVP and song request endpoints are unauthenticated — they use the event slug and a browser fingerprint, not a session.

---

## Testing

All test commands below run from `apps/web`. From the repo root, add `-w @saas/web`, for example `npm run test -w @saas/web`.

### Unit tests (Vitest)

```bash
npm run test                              # Unit and component tests
npm run test -- --coverage                # With coverage (apps/web/coverage)
```

`apps/web/vitest.config.mts` defines three Vitest 5 projects:
- `unit` runs `*.test.ts` files in Node.
- `ui` runs `*.test.tsx` files and hook tests in jsdom.
- `storybook` renders the stories in a browser (see below).

`npm run test` runs only `unit` and `ui`, so it doesn't need a browser.

### E2E tests (Playwright)

Tests live in `apps/web/tests/e2e/`. Required env vars: `E2E_TEST_USER_EMAIL`, `E2E_TEST_USER_PASSWORD`.

```bash
npm run test:e2e                          # All E2E tests
npm run test:e2e:create-event             # Event creation flow
```

### Accessibility tests (axe-core + Playwright)

Audits every key page against WCAG 2.1 AA (Critical + Serious violations block the PR). Additional env var: `TEST_EVENT_SLUG`.

```bash
npm run test:a11y                         # All pages
npm run test:a11y:public                  # Public / unauthenticated pages
npm run test:a11y:dashboard               # Authenticated dashboard pages
```

### Component tests (Storybook)

Storybook 11 uses the `@storybook/nextjs-vite` framework (config in `apps/web/.storybook/`). Stories are `src/**/*.stories.tsx` files.

```bash
npm run storybook                         # Dev server at http://localhost:6006
npm run storybook:build                   # Static build in apps/web/storybook-static
npm run test:storybook                    # Render every story in headless Chromium (Vitest)
```

- **How the tests run:** `test:storybook` runs the `storybook` Vitest project through `@storybook/addon-vitest`. A story fails if it throws while rendering or if its `play` function fails. It replaces `@storybook/test-runner`, which Storybook 11 removed.
- **First run:** it needs Playwright's Chromium. If it reports a missing browser, run `npx playwright install chromium` once.
- **In the editor:** the Vitest extension (VS Code or Cursor) lists the three projects. After `npm install` changes packages, use **Developer: Reload Window**.
- **About the `.mdx` notice:** "No story files found for the specified pattern: src/**/*.mdx" is only a notice, because there are no `.mdx` docs pages yet.

---

## CI/CD

GitHub Actions (`.github/workflows/CI.yml`) runs on every push to `main` and every PR:

| Job | Steps |
|---|---|
| **build** | `npm ci` → `npm run build` (Node 22 + 24 matrix) |
| **test** | Commitlint → ESLint → TypeScript → Vitest + coverage → Storybook tests → a11y tests → E2E tests (Percy) |
| **synchronize-with-crowdin** | Upload/download translations (PR only) |

Required GitHub secrets:

| Secret | Used by |
|---|---|
| `SENTRY_AUTH_TOKEN` | Next.js build (source maps) |
| `CODECOV_TOKEN` | Coverage upload |
| `PERCY_TOKEN` | Visual regression (E2E) |
| `E2E_TEST_USER_EMAIL` | E2E + a11y tests |
| `E2E_TEST_USER_PASSWORD` | E2E + a11y tests |
| `TEST_EVENT_SLUG` | A11y tests (guest event page) |
| `CROWDIN_PROJECT_ID` | i18n sync |
| `CROWDIN_PERSONAL_TOKEN` | i18n sync |

CI sets placeholder values for the app's other environment variables, so builds and tests don't need real keys.

---

## Deployment (Netlify)

The web app is deployed on Netlify (site `bashly-web`, base directory `apps/web`, see `netlify.toml`). The mobile app is built with EAS, not Netlify.

- **Production:** every merge to `main` deploys https://bashly.app.
- **Deploy previews:** every pull request gets one. Pull requests from forks wait for approval before they build.
- **Environment variables:**
  - They're set in Netlify (Project configuration → Environment variables), not in the repo.
  - Keys and passwords are marked **secret**. Netlify then scans every build and fails it if a secret's value appears in the code or the build output.
  - Deploy previews and branch deploys use the Neon `preview` database branch, not production.
  - They also use their own address for sign-in, links and QR codes (`src/utils/previewEnv.ts`). Sign in with email and password there: Google and Spotify only accept the addresses registered with them.
  - Checkout is turned off on a preview that has live Stripe keys.
- **If a build fails with "Module not found"** for a package under the root `node_modules`, Netlify's build cache may hold a stale copy. Use **Retry → Retry without cache**.

---

## Dependency notes

- **One React version for the whole repo.** npm workspaces hoist a single copy of React, so `react` and `react-dom` are pinned to the same exact version in `apps/web` and `apps/mobile` (currently `19.3.0`, the version Expo SDK 58 requires). When upgrading Expo, update React in both apps together; a mismatch puts two copies of React in the tree and breaks hooks in tests and Next's fallback pages.
- **Expo SDK versions.** Use `npx expo install <package>` for any React Native or Expo dependency so versions match the SDK, and run `npx expo-doctor` after upgrades. Expo Go from the app stores supports one SDK at a time, so after Expo Go moves to a newer SDK, use a development build (`npx expo run:ios` / `run:android`) or upgrade the SDK.
- **npm 11 lockfile.** `package-lock.json` is written by npm 11.8. If it changes after a plain `npm install`, check `npm -v` first. npm 10, which CI's Node 22 job uses, can still install from it.
- **Generated files.** `apps/web/next-env.d.ts` is regenerated by `next dev`, `next build` and `next typegen`, so it's git-ignored. `apps/web/AGENTS.md`, written by `next dev`, is committed.
- **Security checks.** Run `npm audit` from the repo root before releases. Upgrade the web app's runtime dependencies (`next`, `better-auth`, `drizzle-orm`, `sharp`, `@sentry/nextjs`) promptly when advisories are published.

---

## Commits

All commits must follow [Conventional Commits](https://www.conventionalcommits.org). Use Commitizen — never write commit messages manually:

```bash
npm run commit
```

**Format:** `type(scope): description`

**Types:** `feat` · `fix` · `refactor` · `style` · `test` · `docs` · `chore`

**Scopes:** `web` · `mobile` · `auth` · `db` · `events` · `music` · `rsvp` · `registry` · `billing` · `api`

---

## Documentation

- `event-saas-blueprint-v2.md` — full product blueprint and architecture decisions
- `bashly-brand-guidelines.html` — design tokens, typography, color system
- `bashly-host-dashboard.html` — host dashboard wireframe reference
- `guest-event-page.html` — guest event page wireframe reference

Built by [Jeazy](https://jfeliweb.com)