import prisma from '@/lib/db';
import type {
	CommandMetrics,
	Guild,
	GuildConfig,
	Prisma,
} from '@prisma/client';
import { Logger } from '@/lib/logger';

/**
 * PrismaService class for handling database operations using Prisma ORM.
 */
class PrismaService {
	/**
	 * Creates a new guild in the database.
	 * Default setup will create a GuildConfig entry as well
	 * @param {Prisma.GuildCreateInput} data - The data for creating a new guild.
	 * @returns {Promise<Guild>} The created guild.
	 */
	async createGuild(data: Prisma.GuildCreateInput): Promise<Guild> {
		try {
			return await prisma.$transaction(async (tx) => {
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
		return prisma.guild.findUnique({ where: { id } });
	}

	/**
	 * Updates a guild in the database.
	 * @param {string} id - The ID of the guild to update.
	 * @param {Prisma.GuildUpdateInput} data - The data to update the guild with.
	 * @returns {Promise<Guild>} The updated guild.
	 */
	async updateGuild(id: string, data: Prisma.GuildUpdateInput): Promise<Guild> {
		return prisma.guild.update({ where: { id }, data });
	}

	/**
	 * Deletes a guild from the database.
	 * @param {string} id - The ID of the guild to delete.
	 * @returns {Promise<Guild>} The deleted guild.
	 */
	async deleteGuild(id: string): Promise<Guild> {
		return prisma.guild.delete({ where: { id } });
	}

	/**
	 * Creates a new guild configuration in the database.
	 * @param {Prisma.GuildConfigCreateInput} data - The data for creating a new guild configuration.
	 * @returns {Promise<GuildConfig>} The created guild configuration.
	 */
	async createGuildConfig(
		data: Prisma.GuildConfigCreateInput,
	): Promise<GuildConfig> {
		return prisma.guildConfig.create({ data });
	}

	/**
	 * Retrieves a guild configuration from the database by its guild ID.
	 * @param {string} guildId - The ID of the guild whose configuration to retrieve.
	 * @returns {Promise<GuildConfig | null>} The found guild configuration or null if not found.
	 */
	async getGuildConfig(guildId: string): Promise<GuildConfig | null> {
		return prisma.guildConfig.findUnique({ where: { guildId } });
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
		return prisma.guildConfig.update({ where: { guildId }, data });
	}

	/**
	 * Deletes a guild configuration from the database.
	 * @param {string} guildId - The ID of the guild whose configuration to delete.
	 * @returns {Promise<GuildConfig>} The deleted guild configuration.
	 */
	async deleteGuildConfig(guildId: string): Promise<GuildConfig> {
		return prisma.guildConfig.delete({ where: { guildId } });
	}

	/**
	 * Creates a new command metric in the database.
	 * @param {Prisma.CommandMetricsCreateInput} data - The data for creating a new command metric.
	 * @returns {Promise<CommandMetrics>} The created command metric.
	 */
	async createCommandMetric(
		data: Prisma.CommandMetricsCreateInput,
	): Promise<CommandMetrics> {
		return prisma.commandMetrics.create({ data });
	}

	/**
	 * Retrieves a command metric from the database by its ID.
	 * @param {string} id - The ID of the command metric to retrieve.
	 * @returns {Promise<CommandMetrics | null>} The found command metric or null if not found.
	 */
	async getCommandMetric(id: string): Promise<CommandMetrics | null> {
		return prisma.commandMetrics.findUnique({ where: { id } });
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
		return prisma.commandMetrics.update({ where: { id }, data });
	}

	/**
	 * Deletes a command metric from the database.
	 * @param {string} id - The ID of the command metric to delete.
	 * @returns {Promise<CommandMetrics>} The deleted command metric.
	 */
	async deleteCommandMetric(id: string): Promise<CommandMetrics> {
		return prisma.commandMetrics.delete({ where: { id } });
	}

	/**
	 * Retrieves a guild with its associated configuration from the database.
	 * @param {string} guildId - The ID of the guild to retrieve with its configuration.
	 * @returns {Promise<(Guild & { config: GuildConfig | null }) | null>} The guild with its configuration, or null if not found.
	 */
	async getGuildWithConfig(
		guildId: string,
	): Promise<(Guild & { config: GuildConfig | null }) | null> {
		return prisma.guild.findUnique({
			where: { id: guildId },
			include: { config: true },
		});
	}
}

export const prismaService = new PrismaService();
