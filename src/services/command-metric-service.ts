import type { Prisma } from '@prisma/client';
import { container } from '@sapphire/framework';
import { prismaService } from '../lib/db/prisma-service.js';
import type { CommandName } from '../types/db-interface.js';

export class CommandMetricService {
	public async createCommandMetric(
		guildId: string,
		userId: string,
		commandName: CommandName,
		guildName?: string,
	) {
		try {
			// First, try to get the existing guild
			let guild = await prismaService.getGuild(guildId);

			// If the guild doesn't exist, then upsert it
			if (!guild) {
				const result = await prismaService.upsertGuildWithConfig(guildId, {
					guildId: guildId,
					name: guildName || 'Unknown Guild',
					// memberCount is now optional, so we don't provide it here
				});
				guild = result.guild;
			}

			const metricData: Prisma.CommandMetricsCreateInput = {
				commandName,
				guild: { connect: { id: guild.id } },
				userId,
			};

			await prismaService.createCommandMetric(metricData);
			container.logger.debug('Command metric created successfully');
		} catch (error) {
			container.logger.error('Failed to create command metric:', error);
		}
	}
}

export const commandMetricService = new CommandMetricService();
