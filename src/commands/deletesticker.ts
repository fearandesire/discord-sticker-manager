import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { InteractionContextType, MessageFlags } from 'discord.js';
import { commandMetricService } from '../services/command-metric-service.js';
import { StickerService } from '../services/sticker-service.js';
import { CommandName } from '../types/db-interface.js';

@ApplyOptions<Command.Options>({
	description: 'Delete a sticker',
	preconditions: ['CanManageStickers'],
})
export class DeleteStickerCommand extends Command {
	private readonly commandName = CommandName.DELETE_STICKER;

	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(
			(builder) =>
				builder //
					.setName(this.name)
					.setDescription(this.description)
					.setContexts([InteractionContextType.Guild])
					.addStringOption((option) =>
						option //
							.setName('name')
							.setDescription('The name of the sticker to delete')
							.setRequired(true),
					),
			{
				idHints: ['1288360428421779457'],
			},
		);
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction,
	) {
		const stickerName = interaction.options.getString('name', true);
		const { guild } = interaction;

		if (!guild) {
			return interaction.reply({
				content: 'This command can only be used in a server.',
				flags: MessageFlags.Ephemeral,
			});
		}

		try {
			const stickerService = new StickerService();
			await stickerService.deleteSticker(guild, stickerName);

			// Create command metric
			await commandMetricService.createCommandMetric(
				interaction.guildId!,
				interaction.user.id,
				this.commandName,
				interaction.guild?.name,
			);

			return interaction.reply({
				content: `Sticker "${stickerName}" has been deleted.`,
				flags: MessageFlags.Ephemeral,
			});
		} catch (error) {
			return interaction.reply({
				content: `Failed to delete sticker: ${(error as Error).message}`,
				flags: MessageFlags.Ephemeral,
			});
		}
	}
}
