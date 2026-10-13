# Discord Sticker Manager

A Discord bot that saves images as server stickers. Right-click a message with an image, or run `/addsticker`, and the image is resized and added to the server's sticker list.

[Support server](https://discord.gg/SWU9jVWGDe) · [top.gg](https://top.gg/bot/1288305121909801061)

## Commands

| Command | What it does |
| --- | --- |
| **Add as a sticker** (message context menu) | Turns an image attachment or sticker link in a message into a sticker |
| `/addsticker` | Adds a sticker from an uploaded image |
| `/editsticker` | Changes a sticker's name, description, or tag emoji |
| `/deletesticker` | Removes a sticker |
| `/getsticker` | Gets the image URL of a sticker in a message |
| `/config` | Sets the server's logs channel |
| `/about`, `/ping` | Bot info and latency |

Sticker commands require the **Manage Expressions** permission. The attachment's file name becomes the sticker name unless it exceeds Discord's limit, in which case a random name is generated.

## Development

Requires Node 18+, pnpm (version pinned in `package.json`), and Postgres.

```bash
cp .env.example .env        # fill in token, owners, database URLs
pnpm install
pnpm prisma:gen             # required before the first build
pnpm prisma:deploy          # apply migrations
pnpm dev                    # build and start
```

Before pushing, run `pnpm build` and `pnpm biome:check:ci`; CI runs the same checks.

### Docker

```bash
pnpm docker:build
docker compose up -d        # reads .env
```

## Working with AI agents

Agent instructions live in [`AGENTS.md`](AGENTS.md) (`CLAUDE.md` imports it). Claude Code cloud sessions install dependencies automatically through `.claude/hooks/session-start.sh`.

## Roadmap

- Add stickers from other servers ("steal" via context menu on a sticker)
- Shared library of common or popular stickers
- User-installable app: send stickers to a chosen server, use in DMs
- Premium tier: higher sticker limits, monthly edit and delete quotas

## License

MIT

## Discord intent compatibility

No Members or Message Content intents are requested. `/addsticker` uploads and the Add as a sticker message menu remain supported using the selected `targetMessage`. Manage Guild Expressions checks still apply. `/ping` remains available. `!ping` only works where Discord supplies message content, such as DMs or messages mentioning the bot; use `/ping` for plain guild commands.
