import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { ApplicationCommandType, type Message } from 'discord.js';

@ApplyOptions<Command.Options>({
	description: 'Get the URL of a sticker from a message',
	enabled: false, // Add this line to disable the command
})
export class GetStickerCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerContextMenuCommand((builder) =>
			builder //
				.setName(this.name)
				.setType(ApplicationCommandType.Message),
		);
	}

	public override async contextMenuRun(
		interaction: Command.ContextMenuCommandInteraction,
	) {
		// Ensure the target is a Message
		if (!interaction.isMessageContextMenuCommand()) {
			return interaction.reply({
				content: 'This command can only be used on messages.',
				ephemeral: true,
			});
		}

		const message = interaction.targetMessage as Message;

		// Check if the message has any stickers
		if (message.stickers.size === 0) {
			return interaction.reply({
				content: 'This message does not contain any stickers.',
				ephemeral: true,
			});
		}

		// Get the first sticker from the message
		const sticker = message.stickers.first();
		console.log(sticker);
		if (!sticker) {
			return interaction.reply({
				content: 'Failed to retrieve the sticker.',
				ephemeral: true,
			});
		}

		// Respond with the sticker URL
		return interaction.reply({
			content: `Sticker URL: ${sticker.url}`,
			ephemeral: true,
		});
	}
}
