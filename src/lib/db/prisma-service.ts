import type { CommandMetrics, Guild, GuildConfig } from '@prisma/client';
import type { Prisma } from '@prisma/client';
import type { PrismaClient } from '@prisma/client';
import type { AppInfo } from '@prisma/client';
import { container } from '@sapphire/framework';
import { Logger } from '../logger';

/**
 * PrismaService class for handling database operations using Prisma ORM.
 */
class PrismaService {
	private prisma: PrismaClient;

	constructor() {
		this.prisma = container.prisma;
	}

	/**
	 * Creates a new guild in the database.
	 * Default setup will create a GuildConfig entry as well
	 * @param {Prisma.GuildCreateInput} data - The data for creating a new guild.
	 * @returns {Promise<Guild>} The created guild.
	 */
	async createGuild(data: Prisma.GuildCreateInput): Promise<Guild> {
		try {
			return await this.prisma.$transaction(async (tx) => {
				const guild = await tx.guild.create({ data });
				await tx.guildConfig.create({
					data: {
						guild: { connect: { id: guild.id } },
					},
				});
				return guild;
			});
		} catch (error) {
			Logger.error(`Failed to create guild: ${error}`);
			throw error;
		}
	}

	/**
	 * Retrieves a guild from the database by its ID.
	 * @param {string} id - The ID of the guild to retrieve.
	 * @returns {Promise<Guild | null>} The found guild or null if not found.
	 */
	async getGuild(id: string): Promise<Guild | null> {
		return this.prisma.guild.findUnique({ where: { id } });
	}

	/**
	 * Updates a guild in the database.
	 * @param {string} id - The ID of the guild to update.
	 * @param {Prisma.GuildUpdateInput} data - The data to update the guild with.
	 * @returns {Promise<Guild>} The updated guild.
	 */
	async updateGuild(id: string, data: Prisma.GuildUpdateInput): Promise<Guild> {
		return this.prisma.guild.update({ where: { id }, data });
	}

	/**
	 * Deletes a guild from the database.
	 * @param {string} id - The ID of the guild to delete.
	 * @returns {Promise<Guild>} The deleted guild.
	 */
	async deleteGuild(id: string): Promise<Guild> {
		return this.prisma.guild.delete({ where: { id } });
	}

	/**
	 * Creates a new guild configuration in the database.
	 * @param {Prisma.GuildConfigCreateInput} data - The data for creating a new guild configuration.
	 * @returns {Promise<GuildConfig>} The created guild configuration.
	 */
	async createGuildConfig(
		data: Prisma.GuildConfigCreateInput,
	): Promise<GuildConfig> {
		return this.prisma.guildConfig.create({ data });
	}

	/**
	 * Retrieves a guild configuration from the database by its guild ID.
	 * @param {string} guildId - The ID of the guild whose configuration to retrieve.
	 * @returns {Promise<GuildConfig | null>} The found guild configuration or null if not found.
	 */
	async getGuildConfig(guildId: string): Promise<GuildConfig | null> {
		return this.prisma.guildConfig.findUnique({ where: { guildId } });
	}

	/**
	 * Updates a guild configuration in the database.
	 * @param {string} guildId - The ID of the guild whose configuration to update.
	 * @param {Prisma.GuildConfigUpdateInput} data - The data to update the guild configuration with.
	 * @returns {Promise<GuildConfig>} The updated guild configuration.
	 */
	async updateGuildConfig(
		guildId: string,
		data: Prisma.GuildConfigUpdateInput,
	): Promise<GuildConfig> {
		return this.prisma.guildConfig.update({ where: { guildId }, data });
	}

	/**
	 * Deletes a guild configuration from the database.
	 * @param {string} guildId - The ID of the guild whose configuration to delete.
	 * @returns {Promise<GuildConfig>} The deleted guild configuration.
	 */
	async deleteGuildConfig(guildId: string): Promise<GuildConfig> {
		return this.prisma.guildConfig.delete({ where: { guildId } });
	}

	/**
	 * Creates a new command metric in the database.
	 * @param {Prisma.CommandMetricsCreateInput} data - The data for creating a new command metric.
	 * @returns {Promise<CommandMetrics>} The created command metric.
	 */
	async createCommandMetric(
		data: Prisma.CommandMetricsCreateInput,
	): Promise<CommandMetrics> {
		return this.prisma.commandMetrics.create({ data });
	}

	/**
	 * Retrieves a command metric from the database by its ID.
	 * @param {string} id - The ID of the command metric to retrieve.
	 * @returns {Promise<CommandMetrics | null>} The found command metric or null if not found.
	 */
	async getCommandMetric(id: string): Promise<CommandMetrics | null> {
		return this.prisma.commandMetrics.findUnique({ where: { id } });
	}

	/**
	 * Updates a command metric in the database.
	 * @param {string} id - The ID of the command metric to update.
	 * @param {Prisma.CommandMetricsUpdateInput} data - The data to update the command metric with.
	 * @returns {Promise<CommandMetrics>} The updated command metric.
	 */
	async updateCommandMetric(
		id: string,
		data: Prisma.CommandMetricsUpdateInput,
	): Promise<CommandMetrics> {
		return this.prisma.commandMetrics.update({ where: { id }, data });
	}

	/**
	 * Deletes a command metric from the database.
	 * @param {string} id - The ID of the command metric to delete.
	 * @returns {Promise<CommandMetrics>} The deleted command metric.
	 */
	async deleteCommandMetric(id: string): Promise<CommandMetrics> {
		return this.prisma.commandMetrics.delete({ where: { id } });
	}

	/**
	 * Retrieves a guild with its associated configuration from the database.
	 * @param {string} guildId - The ID of the guild to retrieve with its configuration.
	 * @returns {Promise<(Guild & { config: GuildConfig | null }) | null>} The guild with its configuration, or null if not found.
	 */
	async getGuildWithConfig(
		guildId: string,
	): Promise<(Guild & { config: GuildConfig | null }) | null> {
		return this.prisma.guild.findUnique({
			where: { guildId: guildId },
			include: { config: true },
		});
	}

	/**
	 * Creates or updates a guild and ensures a corresponding GuildConfig exists.
	 * @param {string} guildId - The ID of the guild.
	 * @param {Prisma.GuildCreateInput} guildData - The data for creating or updating the guild.
	 * @returns {Promise<{ guild: Guild; config: GuildConfig }>} The created or updated guild and its config.
	 */
	async upsertGuildWithConfig(
		guildId: string,
		guildData: Prisma.GuildCreateInput,
	): Promise<{ guild: Guild; config: GuildConfig }> {
		try {
			return await this.prisma.$transaction(async (tx) => {
				// Upsert the Guild
				const guild = await tx.guild.upsert({
					where: { guildId: guildId },
					update: guildData,
					create: { ...guildData, id: guildId },
				});

				// Upsert the GuildConfig
				const config = await tx.guildConfig.upsert({
					where: { guildId: guild.id },
					update: {}, // No updates if it exists
					create: { guildId: guild.id },
				});

				return { guild, config };
			});
		} catch (error) {
			Logger.error(`Failed to upsert guild with config: ${error}`);
			throw error;
		}
	}

	/**
	 * Retrieves the application information from the database.
	 * @returns {Promise<AppInfo | null>} The application information or null if not found.
	 */
	async getAppInfo(): Promise<AppInfo | null> {
		try {
			return await this.prisma.appInfo.findFirst();
		} catch (error) {
			Logger.error(`Failed to retrieve app info: ${error}`);
			throw error;
		}
	}

	/**
	 * Updates the application information in the database.
	 * @param {string} id - The ID of the AppInfo to update.
	 * @param {Prisma.AppInfoUpdateInput} data - The data to update the AppInfo with.
	 * @returns {Promise<AppInfo>} The updated AppInfo.
	 */
	async updateAppInfo(
		id: string,
		data: Prisma.AppInfoUpdateInput,
	): Promise<AppInfo> {
		try {
			return await this.prisma.appInfo.update({ where: { id }, data });
		} catch (error) {
			Logger.error(`Failed to update app info: ${error}`);
			throw error;
		}
	}

	/**
	 * Creates a new AppInfo entry in the database.
	 * @param {Prisma.AppInfoCreateInput} data - The data for creating a new AppInfo.
	 * @returns {Promise<AppInfo>} The created AppInfo.
	 */
	async createAppInfo(data: Prisma.AppInfoCreateInput): Promise<AppInfo> {
		try {
			return await this.prisma.appInfo.create({ data });
		} catch (error) {
			Logger.error(`Failed to create app info: ${error}`);
			throw error;
		}
	}
}

export const prismaService = new PrismaService();
