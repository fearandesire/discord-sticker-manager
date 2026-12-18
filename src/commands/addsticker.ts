import { ApplyOptions } from '@sapphire/decorators';
import { Command, container } from '@sapphire/framework';
import {
	ApplicationCommandType,
	type Attachment,
	DiscordAPIError,
	EmbedBuilder,
	InteractionContextType,
	type Message,
	MessageFlags,
	type Sticker,
} from 'discord.js';
import { appDefaults, topggString } from '../lib/constants.js';
import { AppInfoService } from '../lib/services/app-info-service.js';
import {
	buildVoteNudgeComponents,
	VOTE_NUDGE_MESSAGE,
	voteNudgeThrottle,
} from '../lib/vote-nudge.js';
import { commandMetricService } from '../services/command-metric-service.js';
import { StickerService } from '../services/sticker-service.js';
import { CommandName } from '../types/db-interface.js';
import { processImage } from '../utils/image-processor.js';

@ApplyOptions<Command.Options>({
	description: 'Add a new sticker',
	preconditions: ['CanManageStickers'],
})
export class AddStickerCommand extends Command {
	private readonly commandName = CommandName.CREATE_STICKER;
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerContextMenuCommand(
			(builder) =>
				builder //
					.setName('Add as a sticker')
					.setContexts([InteractionContextType.Guild])
					.setType(ApplicationCommandType.Message),
			{
				idHints: ['1288306794082471936'],
			},
		);

		registry.registerChatInputCommand((builder) =>
			builder
				.setName('addsticker')
				.setDescription('Add a new sticker to the server')
				.addAttachmentOption((option) =>
					option
						.setName('image')
						.setDescription('The image to use as a sticker')
						.setRequired(true),
				)
				.addStringOption((option) =>
					option
						.setName('name')
						.setDescription('The name for the new sticker')
						.setRequired(true),
				),
		);
	}

	/**
	 * Handles the context menu interaction for adding a sticker.
	 * @param {Command.ContextMenuCommandInteraction} interaction - The interaction object.
	 * @returns {Promise<void>}
	 */
	public override async contextMenuRun(
		interaction: Command.ContextMenuCommandInteraction,
	) {
		await interaction.deferReply({ flags: MessageFlags.Ephemeral });

		const message = interaction.isMessageContextMenuCommand()
			? interaction.targetMessage
			: null;

		if (!message) {
			return this.replyWithError(interaction, 'Unable to fetch the message.');
		}

		// Check for sticker URL in content
		const stickerUrl = this.getStickerUrlFromContent(message.content);
		if (stickerUrl) {
			return this.addStickerFromUrl(interaction, stickerUrl);
		}

		const sticker = this.getFirstSticker(message);
		if (sticker) {
			return this.extractSticker(interaction, sticker);
		}

		const attachment = message.attachments.first();
		if (attachment) {
			return this.addAttachmentAsSticker(interaction, attachment);
		}

		return this.replyWithError(
			interaction,
			'No sticker or attachment found in the message.',
		);
	}

	/**
	 * Extracts sticker URL from message content if present
	 * @param content The message content to check
	 * @returns The sticker URL if found, null otherwise
	 */
	private getStickerUrlFromContent(content: string): string | null {
		if (content.includes('/stickers/') && content.startsWith('https://')) {
			return content.trim();
		}
		return null;
	}

	/**
	 * Adds a sticker from a direct URL
	 * @param interaction The command interaction
	 * @param url The URL of the sticker
	 */
	private async addStickerFromUrl(
		interaction: Command.ContextMenuCommandInteraction,
		url: string,
	) {
		try {
			const response = await fetch(url);
			const contentType = response.headers.get('content-type') || '';
			const buffer = await response.arrayBuffer();

			// Extract filename from URL
			const urlParts = url.split('/');
			const fileName = urlParts[urlParts.length - 1].split('?')[0];

			const processedBuffer = await processImage(buffer, contentType);
			const guild = interaction.guild;

			if (!guild) {
				return this.replyWithError(interaction, 'Unable to fetch the guild.');
			}

			const stickerService = new StickerService();
			const sticker = await stickerService.createSticker(
				guild,
				Buffer.from(processedBuffer),
				fileName,
				interaction.user.username,
			);

			container.logger.debug('URL sticker creation completed');

			await this.createCommandMetric(interaction);

			const embed = await this.createSuccessEmbed(sticker.name);

			return this.sendSuccessReply(interaction, embed);
		} catch (error) {
			container.logger.debug('Error processing the sticker URL:', error);
			return this.replyWithError(
				interaction,
				error instanceof Error
					? error.message
					: 'An error occurred while processing the sticker URL.',
			);
		}
	}

	/**
	 * Retrieves the first sticker from a message.
	 * @param {Message} message - The message to check for stickers.
	 * @returns {Sticker | null} The first sticker found, or null if none.
	 */
	private getFirstSticker(message: Message): Sticker | null {
		return message.stickers.first() || null;
	}

	/**
	 * Extracts a sticker from a message and adds it to the guild.
	 * @param {Command.ContextMenuCommandInteraction} interaction - The interaction object.
	 * @param {Sticker} sticker - The sticker to extract and add.
	 * @returns {Promise<void>}
	 */
	private async extractSticker(
		interaction: Command.ContextMenuCommandInteraction,
		sticker: Sticker,
	) {
		try {
			const guild = interaction.guild;
			if (!guild) {
				return this.replyWithError(interaction, 'Unable to fetch the guild.');
			}

			const stickerService = new StickerService();
			const newSticker = await stickerService.createStickerFromExisting(
				guild,
				sticker,
				interaction.user.username,
			);

			container.logger.debug('Sticker extraction completed');

			await this.createCommandMetric(interaction);

			const embed = await this.createSuccessEmbed(newSticker.name);

			return this.sendSuccessReply(interaction, embed);
		} catch (error) {
			container.logger.debug('Error adding existing sticker:', error);
			return this.replyWithError(
				interaction,
				error instanceof Error
					? error.message
					: 'An error occurred while adding the sticker.',
			);
		}
	}

	/**
	 * Adds an attachment as a new sticker to the guild.
	 * @param {Command.ContextMenuCommandInteraction} interaction - The interaction object.
	 * @param {Attachment} attachment - The attachment to process and add as a sticker.
	 * @returns {Promise<void>}
	 */
	private async addAttachmentAsSticker(
		interaction:
			| Command.ContextMenuCommandInteraction
			| Command.ChatInputCommandInteraction,
		attachment: Attachment,
		name?: string,
	) {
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

			const stickerService = new StickerService();
			const sticker = await stickerService.createSticker(
				guild,
				Buffer.from(processedBuffer),
				name || attachment.name,
				interaction.user.username,
			);

			container.logger.debug('Attachment sticker creation completed');

			await this.createCommandMetric(interaction);

			const embed = await this.createSuccessEmbed(sticker.name);

			return this.sendSuccessReply(interaction, embed);
		} catch (error) {
			container.logger.debug('Error processing the attachment:', error);
			if (error instanceof DiscordAPIError) {
				return this.replyWithError(interaction, error.message);
			}
			return this.replyWithError(
				interaction,
				error instanceof Error
					? error.message
					: 'An error occurred while processing the attachment.',
			);
		}
	}

	/**
	 * Replies to the interaction with an error message.
	 * @param {Command.ContextMenuCommandInteraction} interaction - The interaction object.
	 * @param {string} message - The error message to send.
	 * @returns {Promise<void>}
	 */
	private replyWithError(
		interaction:
			| Command.ContextMenuCommandInteraction
			| Command.ChatInputCommandInteraction,
		message: string,
	) {
		const messageAppend = `❓ [Need help? Join the support server](${topggString})`;
		const embed = new EmbedBuilder()
			.setColor(appDefaults.embedColors.error)
			.setTitle('Discord Error')
			.setDescription(`${message}\n\n${messageAppend}`);

		return interaction.editReply({
			embeds: [embed],
		});
	}

	/**
	 * Creates a command metric record.
	 * @param {Command.ContextMenuCommandInteraction} interaction - The interaction object.
	 * @returns {Promise<void>}
	 */
	private async createCommandMetric(
		interaction:
			| Command.ContextMenuCommandInteraction
			| Command.ChatInputCommandInteraction,
	) {
		await commandMetricService.createCommandMetric(
			interaction.guildId!,
			interaction.user.id,
			this.commandName,
			interaction.guild?.name,
		);
	}

	private async createSuccessEmbed(stickerName: string): Promise<EmbedBuilder> {
		const appInfo = await AppInfoService.getAppInfo();
		const footer =
			appInfo.metadata?.globalFooter || 'Developed by fenixforever';
		return new EmbedBuilder()
			.setColor('#00FF00')
			.setTitle('Success')
			.setDescription(
				`✅ Sticker \`${stickerName}\` added to the server!\n\n🛠️ Next steps:\n• Edit: /editsticker ${stickerName}\n• Delete: /deletesticker ${stickerName}\n\n${topggString}`,
			)
			.setFooter({ text: footer });
	}

	/**
	 * Edits the deferred reply with the success embed, then occasionally
	 * follows up with a throttled, ephemeral vote nudge.
	 * @param interaction The command interaction.
	 * @param embed The success embed to send.
	 */
	private async sendSuccessReply(
		interaction:
			| Command.ContextMenuCommandInteraction
			| Command.ChatInputCommandInteraction,
		embed: EmbedBuilder,
	) {
		const reply = await interaction.editReply({ embeds: [embed] });

		if (voteNudgeThrottle.shouldShowVoteNudge(interaction.user.id)) {
			await interaction.followUp({
				content: VOTE_NUDGE_MESSAGE,
				components: buildVoteNudgeComponents(),
				flags: MessageFlags.Ephemeral,
			});
		}

		return reply;
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction,
	) {
		await interaction.deferReply({ flags: MessageFlags.Ephemeral });

		const attachment = interaction.options.getAttachment('image');
		const name = interaction.options.getString('name', true);

		if (!attachment) {
			return this.replyWithError(interaction, 'No image attachment provided.');
		}

		return this.addAttachmentAsSticker(interaction, attachment, name);
	}
}
