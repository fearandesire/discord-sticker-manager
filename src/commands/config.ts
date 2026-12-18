import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { ChannelType } from 'discord.js';
import { prismaService } from '../lib/db/prisma-service.js';

@ApplyOptions<Command.Options>({
	description: 'Configure guild settings',
})
export class UserCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(
			(builder) =>
				builder
					.setName(this.name)
					.setDescription(this.description)
					.addChannelOption((option) =>
						option
							.setName('logs_channel')
							.setDescription('Set the logs channel for the guild')
							.setRequired(true)
							.addChannelTypes(ChannelType.GuildText),
					),
			{
				idHints: ['1289304336844849165'],
			},
		);
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction,
	) {
		const logsChannel = interaction.options.getChannel('logs_channel', true);

		if (!interaction.guildId) {
			return interaction.reply({
				content: 'This command can only be used in a guild.',
				ephemeral: true,
			});
		}

		try {
			await prismaService.updateGuildConfig(interaction.guildId, {
				logsChannelId: logsChannel.id,
			});

			return interaction.reply({
				content: `Logs channel has been set to ${logsChannel.toString()}.`,
				ephemeral: true,
			});
		} catch (error) {
			this.container.logger.error(error);
			return interaction.reply({
				content: 'An error occurred while updating the guild configuration.',
				ephemeral: true,
			});
		}
	}
}
