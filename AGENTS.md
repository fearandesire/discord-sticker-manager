# AGENTS.md

Canonical instructions for every coding agent (Claude Code, Codex, Cursor, others) working in this repo. `CLAUDE.md` imports this file; edit here only.

## What this is

A Discord bot that turns images into server stickers. TypeScript on the [Sapphire framework](https://sapphirejs.dev) (discord.js v14), Postgres via Prisma, images resized with `sharp`. Ships as a Docker image to `ghcr.io/fearandesire/discord-sticker-manager`.

## Verify before you finish

Run these after any change; all must pass (CI runs the same checks):

```bash
pnpm build            # tsc, extra-strict Sapphire config
pnpm biome:check:ci   # lint + format check
pnpm test             # offline interaction/intent regression tests (after build)
```

`pnpm biome:check` auto-fixes lint and format. Offline regression tests use Node's built-in test runner in `tests/`; CI builds the compiled source before running them.

## Setup gotchas

- **pnpm only** (version pinned in `package.json#packageManager`). `.npmrc` hoists deps, so npm/yarn lockfiles are wrong.
- **Run `pnpm prisma:gen` after install and after any `prisma/schema.prisma` edit.** Without it `tsc` fails with ~20 missing `@prisma/client` type errors that look like real bugs.
- **The project is ESM (`"type": "module"`).** `@sapphire/framework` 6.x ships ESM-only and requires Node.js 24+. Relative imports need an explicit `.js` extension (TypeScript's `NodeNext` module resolution).
- Cloud sessions get all of this from `.claude/hooks/session-start.sh`.

## Layout

Sapphire loads pieces by folder (`.sapphirerc.yml`), so placement is behaviour:

| Folder                               | Holds                                                                         |
| ------------------------------------ | ----------------------------------------------------------------------------- |
| `src/commands/`                      | Slash and context-menu commands, one class per file                           |
| `src/listeners/`                     | Discord and Sapphire event listeners                                          |
| `src/preconditions/`                 | Permission gates referenced by name in `@ApplyOptions({ preconditions })`     |
| `src/services/`, `src/lib/services/` | Business logic and DB access; commands call these                             |
| `src/lib/`                           | Client bootstrap (`custom-client.ts`), env parsing, Prisma factory, constants |
| `prisma/`                            | Schema and migrations                                                         |

## Conventions

- **Env vars are defined once, in the zod schema in `src/lib/env.setup.ts`.** Import `env` from `src/lib/setup` instead of reading `process.env`. Add new vars to `.env.example` too.
- Prisma is reached through `container.prisma` (set in `CustomClient.login`).
- New commands: copy an existing one (`src/commands/addsticker.ts` covers chat-input plus context-menu), keep `idHints` when present, gate sticker edits with the `CanManageStickers` precondition, and record usage through `commandMetricService`.
- New preconditions must also extend the `Preconditions` interface (see the `declare module` block at the bottom of each file) or the name will not type-check.
- Style is Biome's: tabs, single quotes. The lefthook pre-commit hook formats staged files.
- Schema changes: `pnpm prisma:migrate` creates a migration; commit the generated folder under `prisma/migrations/`. Never edit an applied migration.

## Known drift (do not copy)

- `src/types/env.d.ts` lags the zod schema; the schema wins.
- `src/utils/metrics-utils.md` is unwired TypeScript saved as Markdown, a draft of the active-users rollup.

## Atlas deploy

Production on Atlas is one Node process under Devbox process-compose, started at boot by `deploy/sticker-manager.service`. The checkout is `/srv/discord-sticker-manager`. The unit runs as `fenix` and calls `/usr/local/bin/devbox`. There is no Docker on Atlas. Railway is fallback documentation only.

Update:

```bash
ssh atlas 'cd /srv/discord-sticker-manager && devbox run deploy'
```

`devbox.json` sets `NODE_ENV=production`. The `setup` and `deploy` scripts install with `NODE_ENV=development` for that one command so pnpm still installs `typescript` and `tsc` can build. The bot process itself stays on `NODE_ENV=production`.

Logs are `logs/bot.log` in the checkout (`devbox services attach` while the stack is up). `logs/` is created by the `setup` and `deploy` scripts and by `ExecStartPre` before process-compose opens the log.

One instance only. A second process with the same Discord token answers every command. Stop the running process before starting another.

Postgres is the existing Supabase database (schema `stickermanager`). `DATABASE_URL` is the pooler and `DIRECT_URL` is the direct connection; they are not the same URL. Do not start a Devbox Postgres for this bot. `.devbox/` is runtime state; do not `git clean -fdx` in the checkout.

## Git and PRs

- Branch from `main`; open PRs against `main`. Agent branches use the `claude/` (or tool-equivalent) prefix.
- Conventional commit subjects, matching history: `feat:`, `fix:`, `refactor:`, `chore:`, `docs:`.
- Open PRs ready, never as drafts. The agent that opened the PR merges it (merge commit, `gh pr merge --merge --match-head-commit <head>`) once CI is green on the latest commit. No `--admin`, force-push or bypass.

## References

- discord.js sticker API: https://discord.js.org/docs/packages/discord.js/14.16.2/GuildStickerManager:Class#create
- Sapphire guide: https://sapphirejs.dev/docs/General/Welcome
