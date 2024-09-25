import type { Guild } from "discord.js";

export async function createSticker(
	guild: Guild,
	imageBuffer: Buffer,
	username: string,
): Promise<void> {
	await guild.stickers.create({
		file: imageBuffer,
		name: "spongesticker",
		description: "Added by StickerManager",
		reason: `Added by StickerManager via user ${username}`,
		tags: "",
	});
}
