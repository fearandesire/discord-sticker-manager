import type { Guild } from "discord.js";
import { randomUUID } from "node:crypto";

export class StickerService {
	private static readonly MAX_NAME_LENGTH = 30; // Discord's limit for a sticker name
	private static readonly MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB in bytes
	private static readonly DEFAULT_TAG = "👨‍🦲";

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
	): Promise<void> {
		if (imageBuffer.length > StickerService.MAX_FILE_SIZE) {
			throw new Error("Image size exceeds our app's maximum limit of 50MB.");
		}

		const stickerName = this.getStickerName(attachmentName);
		const config = StickerService.getStickerConfig(username);

		await guild.stickers.create({
			file: imageBuffer,
			name: stickerName,
			description: config.description,
			reason: config.reason,
			tags: config.tag,
		});
	}

	private getStickerName(attachmentName: string): string {
		if (attachmentName.length <= StickerService.MAX_NAME_LENGTH) {
			return attachmentName;
		}
		return `sticker_${randomUUID().slice(0, 8)}`;
	}
}
