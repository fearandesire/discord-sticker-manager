# AGENTS.md

Canonical instructions for every coding agent (Claude Code, Codex, Cursor, others) working in this repo. `CLAUDE.md` imports this file; edit here only.

## What this is

A Discord bot that turns images into server stickers. TypeScript on the [Sapphire framework](https://sapphirejs.dev) (discord.js v14), Postgres via Prisma, images resized with `sharp`. Ships as a Docker image to `ghcr.io/fearandesire/discord-sticker-manager`.

## Verify before you finish

Run these after any change; both must pass (CI runs the same pair):

```bash
pnpm build            # tsc, extra-strict Sapphire config
pnpm biome:check:ci   # lint + format check
```

`pnpm biome:check` auto-fixes lint and format. There is no test suite yet; when adding one, add its command here and to `.github/workflows/ci.yml`.

## Setup gotchas

- **pnpm only** (version pinned in `package.json#packageManager`). `.npmrc` hoists deps, so npm/yarn lockfiles are wrong.
- **Run `pnpm prisma:gen` after install and after any `prisma/schema.prisma` edit.** Without it `tsc` fails with ~20 missing `@prisma/client` type errors that look like real bugs.
- **Set `PUPPETEER_SKIP_DOWNLOAD=1` before `pnpm install`** in sandboxes. A dev dependency (`@mermaid-js/mermaid-cli`) tries to download Chromium and fails the install when the network blocks it.
- Cloud sessions get all of this from `.claude/hooks/session-start.sh`.

## Layout

Sapphire loads pieces by folder (`.sapphirerc.yml`), so placement is behaviour:

| Folder | Holds |
| --- | --- |
| `src/commands/` | Slash and context-menu commands, one class per file |
| `src/listeners/` | Discord and Sapphire event listeners |
| `src/preconditions/` | Permission gates referenced by name in `@ApplyOptions({ preconditions })` |
| `src/services/`, `src/lib/services/` | Business logic and DB access; commands call these |
| `src/lib/` | Client bootstrap (`custom-client.ts`), env parsing, Prisma factory, constants |
| `prisma/` | Schema and migrations |

## Conventions

- **Env vars are defined once, in the zod schema in `src/lib/env.setup.ts`.** Import `env` from `src/lib/setup` instead of reading `process.env`. Add new vars to `.env.example` too.
- Prisma is reached through `container.prisma` (set in `CustomClient.login`).
- New commands: copy an existing one (`src/commands/addsticker.ts` covers chat-input plus context-menu), keep `idHints` when present, gate sticker edits with the `CanManageStickers` precondition, and record usage through `commandMetricService`.
- New preconditions must also extend the `Preconditions` interface (see the `declare module` block at the bottom of each file) or the name will not type-check.
- Style is Biome's: tabs, single quotes. The lefthook pre-commit hook formats staged files.
- Schema changes: `pnpm prisma:migrate` creates a migration; commit the generated folder under `prisma/migrations/`. Never edit an applied migration.

## Known drift (do not copy)

- `Dockerfile` has a `HEALTHCHECK` on `:3055/health`, but the bot serves no HTTP. Treat it as broken, not as an endpoint to keep alive.
- `src/types/env.d.ts` lags the zod schema; the schema wins.
- `src/utils/metrics-utils.md` is unwired TypeScript saved as Markdown, a draft of the active-users rollup.

## Git and PRs

- Branch from `main`; open PRs against `main`. Agent branches use the `claude/` (or tool-equivalent) prefix.
- Conventional commit subjects, matching history: `feat:`, `fix:`, `refactor:`, `chore:`, `docs:`.
- Draft PR first; it is ready when CI is green.

## References

- discord.js sticker API: https://discord.js.org/docs/packages/discord.js/14.16.2/GuildStickerManager:Class#create
- Sapphire guide: https://sapphirejs.dev/docs/General/Welcome
