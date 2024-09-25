import { ApplyOptions } from "@sapphire/decorators";
import { Command } from "@sapphire/framework";
import { ApplicationCommandType } from "discord.js";
import sharp from "sharp";

@ApplyOptions<Command.Options>({
	description: "Add as a sticker",
})
export class UserCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerContextMenuCommand(
			(builder) =>
				builder //
					.setName("Add as a sticker")
					.setType(ApplicationCommandType.Message),
			{
				idHints: ["1288306794082471936"],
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
			return interaction.reply({
				content: "Unable to fetch the message.",
				ephemeral: true,
			});
		}

		const attachment = message.attachments.first();

		if (!attachment) {
			return interaction.reply({
				content: "No attachment found in the message.",
				ephemeral: true,
			});
		}

		try {
			const response = await fetch(attachment.url);
			const attachmentBuffer = await response.arrayBuffer();

			// Process the image with sharp
			let processedBuffer: Buffer;

			// Convert to PNG if not already
			if (attachment.contentType !== "image/png") {
				processedBuffer = await sharp(Buffer.from(attachmentBuffer))
					.png()
					.toBuffer();
			} else {
				processedBuffer = Buffer.from(attachmentBuffer);
			}

			console.log("Processed image details:", {
				name: attachment.name,
				size: processedBuffer.length,
				contentType: "image/png",
				raw: attachment,
			});

			// Create a sticker in the guild with the processed image
			const guild = interaction.guild;

			if (!guild) {
				return interaction.reply({
					content: "Unable to fetch the guild.",
					ephemeral: true,
				});
			}

			await guild.stickers.create({
				file: processedBuffer,
				name: "spongesticker",
				description: "Added by StickerManager",
				reason: `Added by StickerManager via user ${interaction.user.username}`,
				tags: "",
			});

			return interaction.reply({
				content: "Sticker Created!",
				ephemeral: true,
			});
		} catch (error) {
			console.error("Error processing the attachment:", error);
			return interaction.reply({
				content: "An error occurred while processing the attachment.",
				ephemeral: true,
			});
		}
	}
}
