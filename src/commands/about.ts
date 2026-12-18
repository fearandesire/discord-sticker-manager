import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { EmbedBuilder, MessageFlags } from 'discord.js';
import {
	appDefaults,
	supportServerUrl,
	topggString,
} from '../lib/constants.js';
import { prismaService } from '../lib/db/prisma-service.js';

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
				flags: MessageFlags.Ephemeral,
			});
		}
		const aboutDesc = `${appInfo.description}\n\n${topggString}\n\n[Join the Support Server](${supportServerUrl})\n\n[GitHub](${appInfo.github})`;
		const embed = new EmbedBuilder()
			.setTitle(`About ${appInfo.name}`)
			.setDescription(aboutDesc)
			.addFields(
				{ name: 'Developer', value: appInfo.author, inline: true },
				{ name: 'Version', value: appInfo.version, inline: true },
			)
			.setColor(appDefaults.embedColors.default)
			.setURL(appInfo.github);
		return interaction.reply({ embeds: [embed] });
	}
}
