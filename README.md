# Sticker Manager

[![Servers](https://img.shields.io/badge/servers-89-5865F2?style=flat-square&logo=discord&logoColor=white)](https://discord.com/oauth2/authorize?client_id=1288305121909801061&permissions=1073859584&scope=bot%20applications.commands)

A Discord bot that turns images into server stickers. Right-click a message with an image and pick **Add as a sticker**, or run `/addsticker` and upload one. The bot converts the image to PNG, compresses it under Discord's 500 KB limit, and adds it to the server's sticker list.

[Add to your server](https://discord.com/oauth2/authorize?client_id=1288305121909801061&permissions=1073859584&scope=bot%20applications.commands) · [top.gg](https://top.gg/bot/1288305121909801061) · [Support server](https://discord.gg/Ex8bV4bSm) · [Website](https://charyon.com/bots/sticker-manager)

## Commands

| Command | What it does |
| --- | --- |
| **Add as a sticker** (message context menu) | Creates a sticker from an image attachment or sticker link in the message |
| `/addsticker` | Creates a sticker from an uploaded image, with an optional name |
| `/editsticker` | Changes a sticker's name, description, or tag emoji |
| `/deletesticker` | Deletes a sticker by name |
| `/config` | Sets the channel the server uses for bot logs |
| `/about` | Shows version, author, and links for the bot |
| `/ping` | Checks that the bot is responding, and how fast |

Sticker commands require the **Manage Expressions** permission, so they respect who the server trusts with its stickers. A sticker is named after the attachment's file name unless that name breaks Discord's limit, in which case a random name is used. Every command replies privately to the person who ran it.

The bot does not use the Members or Message Content intents. The context menu works on the message you select, `/addsticker` works on the attachment you upload, and `/ping` is a slash command. A `!ping` prefix command answers only where Discord already gives the bot message content, which means direct messages and messages that mention the bot.

## Self-hosting

You need Node.js 24 or newer, pnpm 10, and a Postgres database. The bot is ESM and uses `@sapphire/framework` 6, which is why Node 24 is the floor.

```bash
git clone https://github.com/fearandesire/discord-sticker-manager.git
cd discord-sticker-manager
cp .env.example .env     # fill in the values below
pnpm install
pnpm prisma:gen          # required before the first build
pnpm prisma:deploy       # applies the database migrations
pnpm build
pnpm start
```

### Environment variables

| Name | Required | What it is |
| --- | --- | --- |
| `DISCORD_TOKEN` | yes | Bot token from the [Discord developer portal](https://discord.com/developers/applications) |
| `OWNERS` | yes | Comma-separated Discord user IDs allowed to run owner-only commands |
| `DATABASE_URL` | yes | Postgres connection string the bot uses at runtime |
| `DIRECT_URL` | yes | Direct (non-pooled) Postgres connection string used for migrations |
| `NODE_ENV` | no | `development` (default), `production`, `test`, or `debug` |
| `APP_NAME` | yes | Name shown in the bot's own metadata and embeds |

Values are never stored in the repository. `.env` is ignored by git and validated at startup, so a missing or malformed variable stops the bot with an error that names it.

`DATABASE_URL` and `DIRECT_URL` point at the same database. They are separate because a pooler URL does not carry the session settings Prisma migrations need.

### Docker

```bash
pnpm docker:build
docker compose up -d     # reads .env
```

### Inviting your own instance

Create an application in the Discord developer portal, give it the bot token you put in `.env`, and invite it with the `bot` and `applications.commands` scopes plus **Manage Expressions**, **View Channels**, **Send Messages**, **Embed Links**, **Attach Files**, and **Read Message History**. Slash commands are registered on startup, so the first run takes a moment before they appear.

## Data the bot stores

The bot keeps a Postgres record of the servers it is in and how it is used:

| Data | Why |
| --- | --- |
| Server ID, name, member count | Knows which servers it serves, recorded when it joins |
| Command name, server ID, user ID, timestamp | Usage metrics, so the most-used commands are visible |
| Sticker ID, creator user ID, server ID, timestamp | Counts stickers created per server |
| Logs channel ID | The channel chosen with `/config` |
| App metadata | Name, version, description, and links shown by `/about` |

It stores no message content and no images after a sticker is created. The full policies are at [Privacy](https://charyon.com/bots/sticker-manager/privacy) and [Terms](https://charyon.com/bots/sticker-manager/terms).

## Contributing

Bug reports and pull requests are welcome. Open an issue first for anything larger than a small fix, so the approach can be agreed before the code is written.

```bash
pnpm build            # type-check and compile
pnpm biome:check:ci   # lint and format check
pnpm test             # offline interaction and intent regression tests
```

CI runs the same three checks, and a pull request needs them green before it can merge. `AGENTS.md` documents the project layout and the conventions the code follows, including where each kind of piece lives and how the environment schema works.

Development depends on a reachable Postgres database; a local Docker Postgres works, and `docker-compose.yml` shows the shape of the connection.

## License

[AGPL-3.0-or-later](LICENSE). If you run a modified version as a network service, the license requires you to offer its source to the people using it.
