import type { AppInfo } from '@prisma/client';
import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { EmbedBuilder } from 'discord.js';
import { AppInfoService } from '../lib/services/app-info-service';

@ApplyOptions<Command.Options>({
	description: 'Admin configuration command',
})
export class AdminConfigCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(
			(builder) =>
				builder //
					.setName(this.name)
					.setDescription(this.description)
					.addSubcommand((subcommand) =>
						subcommand
							.setName('view_app_info')
							.setDescription('View current app info'),
					)
					.addSubcommand((subcommand) =>
						subcommand
							.setName('update_app_info')
							.setDescription('Update app info')
							.addStringOption((option) =>
								option
									.setName('field')
									.setDescription('Field to update')
									.setRequired(true)
									.addChoices(
										{ name: 'Name', value: 'name' },
										{ name: 'Version', value: 'version' },
										{ name: 'Description', value: 'description' },
										{ name: 'Author', value: 'author' },
										{ name: 'License', value: 'license' },
										{ name: 'Homepage', value: 'homepage' },
									),
							)
							.addStringOption((option) =>
								option
									.setName('value')
									.setDescription('New value for the field')
									.setRequired(true),
							),
					),
			{ guildIds: ['777353407383339038'] },
		);
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction,
	) {
		const subcommand = interaction.options.getSubcommand();

		switch (subcommand) {
			case 'view_app_info':
				return this.viewAppInfo(interaction);
			case 'update_app_info':
				return this.updateAppInfo(interaction);
			default:
				return interaction.reply({
					content: 'Invalid subcommand',
					ephemeral: true,
				});
		}
	}

	private async viewAppInfo(interaction: Command.ChatInputCommandInteraction) {
		const appInfo = await AppInfoService.getAppInfo();

		const embed = new EmbedBuilder()
			.setTitle('App Info')
			.addFields(
				{ name: 'Name', value: appInfo.name },
				{ name: 'Version', value: appInfo.version },
				{ name: 'Description', value: appInfo.description },
				{ name: 'Author', value: appInfo.author },
				{ name: 'License', value: appInfo.license },
				{ name: 'Homepage', value: appInfo.homepage },
			);

		return interaction.reply({ embeds: [embed], ephemeral: true });
	}

	private async updateAppInfo(
		interaction: Command.ChatInputCommandInteraction,
	) {
		const field = interaction.options.getString('field', true) as keyof Omit<
			AppInfo,
			'id' | 'createdAt' | 'updatedAt'
		>;
		const value = interaction.options.getString('value', true);

		try {
			await AppInfoService.updateAppInfo({
				[field]: value,
			});

			return interaction.reply({
				content: `Successfully updated ${String(field)} to "${value}"`,
				ephemeral: true,
			});
		} catch (error) {
			this.container.logger.error(error);
			return interaction.reply({
				content: 'An error occurred while updating app info',
				ephemeral: true,
			});
		}
	}
}
