import { randomUUID } from 'node:crypto';
import type { Guild, Sticker } from 'discord.js';

/**
 * @summary Service class for managing Discord stickers.
 * @description This class provides CRUD methods for managing stickers in a guild.
 * There's also a default configuration that's applied from the static fields.
 */
export class StickerService {
	/**
	 * The maximum length for a sticker name.
	 * @private
	 * @static
	 * @readonly
	 */
	private static readonly MAX_NAME_LENGTH = 30; // Discord's limit for a sticker name

	/**
	 * The maximum file size we will allow for a sticker image.
	 * @private
	 * @static
	 * @readonly
	 */
	private static readonly MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB in bytes

	/**
	 * @summary The default 'tag' for a sticker.
	 * @description This is the emoji that will be used to tag the sticker.
	 * @private
	 * @static
	 * @readonly
	 */
	private static readonly DEFAULT_TAG = '👨‍🦲';

	/**
	 * Gets the configuration for a new sticker.
	 * @param username - The username of the user adding the sticker.
	 * @returns The sticker configuration object.
	 */
	private static getStickerConfig(
		username: string,
		description?: string,
		tag?: string,
	) {
		return {
			description:
				description || `Added by StickerManager via user ${username}`,
			reason: `Added by StickerManager via user ${username}`,
			tag: tag || StickerService.DEFAULT_TAG,
		};
	}

	/**
	 * Creates a new sticker in the specified guild.
	 * @param guild - The Discord guild where the sticker will be created.
	 * @param imageBuffer - The image buffer of the sticker.
	 * @param attachmentName - The name of the attachment.
	 * @param username - The username of the user creating the sticker.
	 * @returns A Promise that resolves to the created Sticker.
	 * @throws Error if the image size exceeds the maximum limit.
	 */
	public async createSticker(
		guild: Guild,
		imageBuffer: Buffer,
		attachmentName: string,
		username: string,
		description?: string,
		tag?: string,
	): Promise<Sticker> {
		if (imageBuffer.length > StickerService.MAX_FILE_SIZE) {
			throw new Error("Image size exceeds our app's maximum limit of 50MB.");
		}

		const stickerName = this.removeFileExtension(
			this.getStickerName(attachmentName),
		);
		const config = StickerService.getStickerConfig(username, description, tag);

		const sticker = await guild.stickers.create({
			file: imageBuffer,
			name: stickerName,
			description: config.description,
			reason: config.reason,
			tags: config.tag,
		});

		return sticker;
	}

	/**
	 * Generates a valid sticker name based on the attachment name.
	 * @param attachmentName - The original attachment name.
	 * @returns A valid sticker name.
	 */
	private getStickerName(attachmentName: string): string {
		if (attachmentName.length <= StickerService.MAX_NAME_LENGTH) {
			return attachmentName;
		}
		return `sticker_${randomUUID().slice(0, 8)}`;
	}

	/**
	 * Edits an existing sticker in the specified guild.
	 * @param guild - The Discord guild where the sticker exists.
	 * @param currentName - The current name of the sticker to edit.
	 * @param newName - The new name for the sticker (optional).
	 * @param newDescription - The new description for the sticker (optional).
	 * @param tag - The new tag for the sticker (optional).
	 * @throws Error if the sticker is not found or if the edit fails.
	 */
	public async editSticker(
		guild: Guild,
		currentName: string,
		newName: string | null,
		newDescription: string | null,
		tag: string | null,
	): Promise<void> {
		const sticker = guild.stickers.cache.find(
			(s) => s.name.toLowerCase() === currentName.toLowerCase(),
		);

		if (!sticker) {
			throw new Error(`Sticker "${currentName}" not found.`);
		}

		if (newName && newName.length > StickerService.MAX_NAME_LENGTH) {
			throw new Error(
				`New sticker name exceeds the maximum length of ${StickerService.MAX_NAME_LENGTH} characters.`,
			);
		}

		try {
			const updateData: {
				name?: string;
				description?: string;
				tags?: string;
			} = {};

			if (newName) updateData.name = newName;
			if (newDescription) updateData.description = newDescription;
			if (tag) updateData.tags = tag;

			if (Object.keys(updateData).length === 0) {
				throw new Error('No valid updates provided for the sticker.');
			}

			await sticker.edit(updateData);
		} catch (error) {
			throw new Error(`Failed to edit sticker: ${(error as Error).message}`);
		}
	}

	/**
	 * Deletes a sticker from the specified guild.
	 * @param guild - The Discord guild where the sticker exists.
	 * @param stickerName - The name of the sticker to delete.
	 * @throws Error if the sticker is not found or if the deletion fails.
	 */
	public async deleteSticker(guild: Guild, stickerName: string): Promise<void> {
		const sticker = guild.stickers.cache.find(
			(s) => s.name.toLowerCase() === stickerName.toLowerCase(),
		);

		if (!sticker) {
			throw new Error(`Sticker "${stickerName}" not found.`);
		}

		try {
			await sticker.delete('Deleted by StickerManager');
		} catch (error) {
			throw new Error(`Failed to delete sticker: ${(error as Error).message}`);
		}
	}

	/**
	 * Creates a new sticker in the specified guild from an existing sticker.
	 * @param guild - The Discord guild where the sticker will be created.
	 * @param existingSticker - The existing sticker to copy.
	 * @param username - The username of the user creating the sticker.
	 * @returns A Promise that resolves to the created Sticker.
	 * @throws Error if the sticker creation fails.
	 */
	public async createStickerFromExisting(
		guild: Guild,
		existingSticker: Sticker,
		username: string,
		description?: string,
		tag?: string,
	): Promise<Sticker> {
		const stickerUrl = existingSticker.url;
		const response = await fetch(stickerUrl);
		const imageBuffer = Buffer.from(await response.arrayBuffer());

		if (imageBuffer.length > StickerService.MAX_FILE_SIZE) {
			throw new Error("Sticker size exceeds our app's maximum limit of 50MB.");
		}

		const stickerName = this.removeFileExtension(
			this.getStickerName(existingSticker.name),
		);
		const config = StickerService.getStickerConfig(username, description, tag);

		const newSticker = await guild.stickers.create({
			file: imageBuffer,
			name: stickerName,
			description: config.description,
			reason: config.reason,
			tags: tag || existingSticker.tags || config.tag,
		});

		return newSticker;
	}

	private removeFileExtension(name: string): string {
		return name.replace(/\.[^/.]+$/, '');
	}
}
