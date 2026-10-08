import type { PrismaClient } from '@prisma/client';
import { LogLevel, SapphireClient, container } from '@sapphire/framework';
import type { ClientOptions } from 'discord.js';
import { ActivityType, GatewayIntentBits } from 'discord.js';
import { createPrismaInstance } from './db';
import { env } from './setup';

export class CustomClient extends SapphireClient {
	private statusUpdateInterval?: NodeJS.Timeout;
	private shuttingDown = false;

	constructor(options?: ClientOptions) {
		super({
			defaultPrefix: '!',
			regexPrefix: /^(hey +)?bot[,! ]/i,
			caseInsensitiveCommands: true,
			intents: [
				GatewayIntentBits.DirectMessages,
				GatewayIntentBits.GuildMessages,
				GatewayIntentBits.Guilds,
				GatewayIntentBits.MessageContent,
				GatewayIntentBits.GuildMembers,
			],
			loadMessageCommandListeners: true,
			logger: {
				level: LogLevel.Debug,
			},
			...options,
		});
	}

	private async updateStatus() {
		const guildCount = this.guilds.cache.size;
		await this.user?.setActivity({
			name: `✨ Managing Stickers for ${guildCount} servers`,
			type: ActivityType.Custom,
		});
		this.logger.debug(`Updated status: Watching ${guildCount} servers`);
	}

	public async start() {
		try {
			this.logger.info('Initializing client');
			await this.login(env.DISCORD_TOKEN);

			// Initial status update
			await this.updateStatus();

			// Set up hourly status updates
			this.statusUpdateInterval = setInterval(
				() => {
					this.updateStatus().catch((error) => {
						this.logger.error('Failed to update status:', error);
					});
				},
				60 * 60 * 1000,
			); // 1 hour in milliseconds

			this.logger.info('Client initialized and logged in');
		} catch (error) {
			this.logger.fatal(error);
			await this.destroy();
			process.exit(1);
		}
	}

	public override async login(token?: string) {
		// Initialize Prisma before logging in
		container.prisma = createPrismaInstance();
		await container.prisma.$connect();
		this.logger.info('Connected to database');
		this.logger.info('Logging in');
		return super.login(token);
	}

	public override async destroy() {
		if (this.shuttingDown) {
			return;
		}
		this.shuttingDown = true;

		// Clear the status update interval
		if (this.statusUpdateInterval) {
			clearInterval(this.statusUpdateInterval);
			this.statusUpdateInterval = undefined;
		}

		// Login assigns container.prisma. A signal before that must still
		// close the gateway instead of throwing on a missing client.
		const prisma = container.prisma;
		if (prisma) {
			await prisma.$disconnect();
			this.logger.info('Disconnected from database');
		}

		return super.destroy();
	}
}

// Extend the Container type
declare module '@sapphire/pieces' {
	interface Container {
		prisma: PrismaClient;
	}
}
