import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { EmbedBuilder, InteractionContextType, MessageFlags } from 'discord.js';
import { appDefaults, topggString } from '../lib/constants.js';
import { commandMetricService } from '../services/command-metric-service.js';
import { StickerService } from '../services/sticker-service.js';
import { CommandName } from '../types/db-interface.js';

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
				flags: MessageFlags.Ephemeral,
			});
			return;
		}

		const currentName = interaction.options.getString('current_name', true);
		const newName = interaction.options.getString('new_name');
		const newDescription = interaction.options.getString('new_description');
		const newTag = interaction.options.getString('new_tag');

		if (!newName && !newDescription && !newTag) {
			await interaction.reply({
				content:
					'You must provide at least one of: new name, new description, or new tag.',
				flags: MessageFlags.Ephemeral,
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

			await commandMetricService.createCommandMetric(
				interaction.guildId!,
				interaction.user.id,
				this.commandName,
				interaction.guild?.name,
			);

			const updatedFields = [
				newName && `Name: ${newName}`,
				newDescription && `Description: ${newDescription}`,
				newTag && `Tag: ${newTag}`,
			].filter(Boolean);

			const embed = new EmbedBuilder()
				.setColor(appDefaults.embedColors.success)
				.setTitle(`Sticker "${currentName}" Updated`)
				.setDescription(
					`The sticker has been updated successfully.\n\nUpdated information:\n${updatedFields.join('\n')}\n\n${topggString}`,
				)
				.setTimestamp();

			await interaction.reply({
				embeds: [embed],
				flags: MessageFlags.Ephemeral,
			});
		} catch (error) {
			await interaction.reply({
				content: `Failed to edit sticker: \`${(error as Error).message}\``,
				flags: MessageFlags.Ephemeral,
			});
		}
	}
}
