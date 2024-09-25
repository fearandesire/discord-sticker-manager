import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { ApplicationCommandType } from 'discord.js';
import { StickerService } from '../services/sticker-service';
import { processImage } from '../utils/image-processor';

@ApplyOptions<Command.Options>({
	description: 'Add as a sticker',
})
export class UserCommand extends Command {
	private stickerService: StickerService;

	public constructor(context: Command.Context, options: Command.Options) {
		super(context, options);
		this.stickerService = new StickerService();
	}

	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerContextMenuCommand(
			(builder) =>
				builder //
					.setName('Add as a sticker')
					.setType(ApplicationCommandType.Message),
			{
				idHints: ['1288306794082471936'],
			},
		);
	}

	public override async contextMenuRun(
		interaction: Command.ContextMenuCommandInteraction,
	) {
		const message = await interaction.channel?.messages.fetch(
			interaction.targetId,
		);

		if (!message) {
			return this.replyWithError(interaction, 'Unable to fetch the message.');
		}

		const attachment = message.attachments.first();

		if (!attachment) {
			return this.replyWithError(
				interaction,
				'No attachment found in the message.',
			);
		}

		try {
			const response = await fetch(attachment.url);
			const attachmentBuffer = await response.arrayBuffer();
			const processedBuffer = await processImage(
				attachmentBuffer,
				attachment.contentType ?? '',
			);
			const guild = interaction.guild;

			if (!guild) {
				return this.replyWithError(interaction, 'Unable to fetch the guild.');
			}

			const sticker = await this.stickerService.createSticker(
				guild,
				processedBuffer,
				attachment.name ?? 'unnamed_sticker',
				interaction.user.username,
			);

			return interaction.reply({
				content: `Sticker created!\n**Name:** \`${sticker.name}\``,
				ephemeral: true,
			});
		} catch (error) {
			console.error('Error processing the attachment:', error);
			return this.replyWithError(
				interaction,
				error instanceof Error
					? error.message
					: 'An error occurred while processing the attachment.',
			);
		}
	}

	private replyWithError(
		interaction: Command.ContextMenuCommandInteraction,
		message: string,
	) {
		return interaction.reply({
			content: message,
			ephemeral: true,
		});
	}
}
