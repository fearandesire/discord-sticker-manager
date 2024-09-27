import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { InteractionContextType } from 'discord.js';
import { commandMetricService } from '../services/command-metric-service';
import { StickerService } from '../services/sticker-service';
import { CommandName } from '../types/db-interface';

@ApplyOptions<Command.Options>({
	description: 'Edit an existing sticker',
	preconditions: ['CanManageStickers'],
})
export class EditStickerCommand extends Command {
	private readonly commandName = CommandName.EDIT_STICKER;

	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(
			(builder) =>
				builder //
					.setName('editsticker')
					.setContexts([InteractionContextType.Guild])
					.setDescription(this.description)
					.addStringOption((option) =>
						option
							.setName('current_name')
							.setDescription('The current name of the sticker')
							.setRequired(true),
					)
					.addStringOption((option) =>
						option
							.setName('new_name')
							.setDescription('The new name of the sticker')
							.setRequired(false),
					)
					.addStringOption((option) =>
						option
							.setName('new_description')
							.setDescription('The new description of the sticker')
							.setRequired(false),
					)
					.addStringOption((option) =>
						option
							.setName('new_tag')
							.setDescription('The new tag for the sticker (emoji)')
							.setRequired(false),
					),
			{
				idHints: ['1288336668457304137'],
			},
		);
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction,
	) {
		if (!interaction.guild) {
			await interaction.reply({
				content: 'This command can only be used in a server.',
				ephemeral: true,
			});
			return;
		}

		const currentName = interaction.options.getString('current_name', true);
		const newName = interaction.options.getString('new_name') || null;
		const newDescription =
			interaction.options.getString('new_description') || null;
		const newTag = interaction.options.getString('new_tag') || null;

		if (!newName && !newDescription && !newTag) {
			await interaction.reply({
				content:
					'You must provide at least one of: new name, new description, or new tag.',
				ephemeral: true,
			});
			return;
		}

		try {
			const stickerService = new StickerService();
			await stickerService.editSticker(
				interaction.guild,
				currentName,
				newName,
				newDescription,
				newTag,
			);

			// Create command metric
			await commandMetricService.createCommandMetric(
				interaction.guildId!,
				interaction.user.id,
				this.commandName,
				interaction.guild?.name,
			);

			// Prepare the response message
			let responseContent = `Sticker "${currentName}" has been updated successfully.\n\nUpdated information:`;
			if (newName) responseContent += `\n- New name: ${newName}`;
			if (newDescription)
				responseContent += `\n- New description: ${newDescription}`;
			if (newTag) responseContent += `\n- New tag: ${newTag}`;

			await interaction.reply({
				content: responseContent,
				ephemeral: true,
			});
		} catch (error) {
			await interaction.reply({
				content: `Failed to edit sticker: \`${(error as Error).message}\``,
				ephemeral: true,
			});
		}
	}
}
