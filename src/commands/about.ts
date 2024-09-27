import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { EmbedBuilder } from 'discord.js';
import { prismaService } from '../lib/db/prisma-service';

@ApplyOptions<Command.Options>({
	description: 'Information about Sticker Manager',
})
export class UserCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand((builder) =>
			builder //
				.setName(this.name)
				.setDescription(this.description),
		);
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction,
	) {
		const appInfo = await prismaService.getAppInfo();

		if (!appInfo) {
			return interaction.reply({
				content: 'Unable to retrieve application information.',
				ephemeral: true,
			});
		}

		const embed = new EmbedBuilder()
			.setTitle(`About ${appInfo.name}`)
			.setDescription(appInfo.description)
			.addFields(
				{ name: 'Version', value: appInfo.version, inline: true },
				{ name: 'Author', value: appInfo.author, inline: true },
				{ name: 'License', value: appInfo.license, inline: true },
			)
			.setFooter({ text: `Homepage: ${appInfo.homepage}` })
			.setColor('#0099ff');

		return interaction.reply({ embeds: [embed] });
	}
}
