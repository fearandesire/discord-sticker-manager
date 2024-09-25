import type { Prisma } from '@prisma/client';
import { ApplyOptions } from '@sapphire/decorators';
import { Command, container } from '@sapphire/framework';
import {
	ApplicationCommandType,
	type Attachment,
	InteractionContextType,
	type Message,
	type Sticker,
} from 'discord.js';
import { prismaService } from '../lib/db/prisma-service';
import { StickerService } from '../services/sticker-service';
import { CommandName } from '../types/db-interface';
import { processImage } from '../utils/image-processor';
/**
 * Command to add a new sticker to the guild.
 * @extends {Command}
 */
@ApplyOptions<Command.Options>({
	description: 'Add a new sticker',
	preconditions: ['CanManageStickers'],
})
export class AddStickerCommand extends Command {
	private readonly commandName = CommandName.CREATE_STICKER;
	/**
	 * Registers the application command for adding a sticker.
	 * @param {Command.Registry} registry - The command registry.
	 */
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
	}

	/**
	 * Handles the context menu interaction for adding a sticker.
	 * @param {Command.ContextMenuCommandInteraction} interaction - The interaction object.
	 * @returns {Promise<void>}
	 */
	public override async contextMenuRun(
		interaction: Command.ContextMenuCommandInteraction,
	) {
		const message = await interaction.channel?.messages.fetch(
			interaction.targetId,
		);

		if (!message) {
			return this.replyWithError(interaction, 'Unable to fetch the message.');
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

			return interaction.reply({
				content: `Sticker added to the server!\n**Name:** \`${newSticker.name}\``,
				ephemeral: true,
			});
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
		interaction: Command.ContextMenuCommandInteraction,
		attachment: Attachment,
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
				attachment.name,
				interaction.user.username,
			);

			container.logger.debug('Attachment sticker creation completed');

			await this.createCommandMetric(interaction);

			return interaction.reply({
				content: `Sticker created!\n**Name:** \`${sticker.name}\``,
				ephemeral: true,
			});
		} catch (error) {
			container.logger.debug('Error processing the attachment:', error);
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
		interaction: Command.ContextMenuCommandInteraction,
		message: string,
	) {
		return interaction.reply({
			content: message,
			ephemeral: true,
		});
	}

	/**
	 * Creates a command metric record.
	 * @param {Command.ContextMenuCommandInteraction} interaction - The interaction object.
	 * @returns {Promise<void>}
	 */
	private async createCommandMetric(
		interaction: Command.ContextMenuCommandInteraction,
	) {
		try {
			const guildId = interaction.guildId!;

			// First, try to get the existing guild
			let guild = await prismaService.getGuild(guildId);

			// If the guild doesn't exist, then upsert it
			if (!guild) {
				const guildMemberCount = interaction.guild?.memberCount || 0;
				const result = await prismaService.upsertGuildWithConfig(guildId, {
					guildId: guildId,
					name: interaction.guild?.name || 'Unknown Guild',
					memberCount: guildMemberCount,
				});
				guild = result.guild;
			}

			const metricData: Prisma.CommandMetricsCreateInput = {
				commandName: this.commandName,
				guild: { connect: { id: guild.id } },
				userId: interaction.user.id,
			};

			await prismaService.createCommandMetric(metricData);
			container.logger.debug('Command metric created successfully');
		} catch (error) {
			container.logger.error('Failed to create command metric:', error);
		}
	}
}
