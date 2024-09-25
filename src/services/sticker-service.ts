import { randomUUID } from 'node:crypto';
import type { Guild, Sticker } from 'discord.js';

export class StickerService {
	private static readonly MAX_NAME_LENGTH = 30; // Discord's limit for a sticker name
	private static readonly MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB in bytes
	private static readonly DEFAULT_TAG = '👨‍🦲';

	private static getStickerConfig(username: string) {
		return {
			description: `Added by StickerManager via user ${username}`,
			reason: `Added by StickerManager via user ${username}`,
			tag: StickerService.DEFAULT_TAG,
		};
	}

	public async createSticker(
		guild: Guild,
		imageBuffer: Buffer,
		attachmentName: string,
		username: string,
	): Promise<Sticker> {
		if (imageBuffer.length > StickerService.MAX_FILE_SIZE) {
			throw new Error("Image size exceeds our app's maximum limit of 50MB.");
		}

		const stickerName = this.getStickerName(attachmentName);
		const config = StickerService.getStickerConfig(username);

		const sticker = await guild.stickers.create({
			file: imageBuffer,
			name: stickerName,
			description: config.description,
			reason: config.reason,
			tags: config.tag,
		});

		return sticker;
	}

	private getStickerName(attachmentName: string): string {
		if (attachmentName.length <= StickerService.MAX_NAME_LENGTH) {
			return attachmentName;
		}
		return `sticker_${randomUUID().slice(0, 8)}`;
	}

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
}
