# AgriNara repository guide

## Development

- Use `docs/prd.md` for product requirements and `docs/build.md` for
  implementation guidance.
- Run `npm ci` and `npm run dev` with Node.js 24.
- Keep TypeScript and JSX readable. Use two spaces, aim for 80 columns,
  and put long expressions and component properties on separate lines.
- Use Indonesian interface copy, IDR currency, and Asia/Jakarta for
  operational times. Label simulated data.

## Architecture

- Use Next.js App Router for public, authentication, and dashboard routes.
- Put REST handlers under `src/app/api/v1`, server logic under `src/server`,
  and Drizzle schemas under `src/db/schema`.
- Check sessions, roles, active memberships, tenant ownership, and
  assignments on the server before accessing protected records.
- Keep secrets server-side. Use transactions for balance and stock changes.
  Require authorized human approval for critical agent actions.

## Verification

- Run lint, type checking, and the production build before committing.
- Check changed interfaces on desktop and mobile, including keyboard access.
- Write English commit subjects as `type(scope): description`. Use a
  comma-separated scope for related modules, e.g. `feat(company,contracts)`.
  Follow the requested push destination.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
