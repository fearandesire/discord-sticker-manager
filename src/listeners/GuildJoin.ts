import { ApplyOptions } from '@sapphire/decorators';
import { Listener, type ListenerOptions } from '@sapphire/framework';
import { container } from '@sapphire/framework';
import type { Events, Guild } from 'discord.js';
import { prismaService } from '../lib/db/prisma-service';

@ApplyOptions<ListenerOptions>({
	event: 'guildCreate',
})
export class GuildJoinListener extends Listener<typeof Events.GuildCreate> {
	public override async run(guild: Guild): Promise<void> {
		try {
			const prisma = prismaService;

			const guildData = {
				guildId: guild.id,
				name: guild.name,
				memberCount: guild.memberCount,
			};

			const { guild: createdGuild, config } =
				await prisma.upsertGuildWithConfig(guild.id, guildData);

			container.logger.info(
				`Joined a new guild: ${guild.name} (ID: ${guild.id})`,
			);
		} catch (error) {
			container.logger.error(
				`Error while processing new guild join for ${guild.name} (ID: ${guild.id}):`,
				error,
			);
		}
	}
}
