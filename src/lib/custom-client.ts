import type { PrismaClient } from '@prisma/client';
import { LogLevel, SapphireClient, container } from '@sapphire/framework';
import type { ClientOptions } from 'discord.js';
import { GatewayIntentBits } from 'discord.js';
import { createPrismaInstance } from './db';
import { env } from './setup';

export class CustomClient extends SapphireClient {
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

	public async start() {
		try {
			this.logger.info('Initializing client');
			await this.login(env.DISCORD_TOKEN);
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
		// Disconnect Prisma before destroying the client
		await container.prisma.$disconnect();
		this.logger.info('Disconnected from database');

		return super.destroy();
	}
}

// Extend the Container type
declare module '@sapphire/pieces' {
	interface Container {
		prisma: PrismaClient;
	}
}
