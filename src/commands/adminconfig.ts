import type { AppInfo } from '@prisma/client';
import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { EmbedBuilder, MessageFlags, PermissionFlagsBits } from 'discord.js';
import { AppInfoService } from '../lib/services/app-info-service.js';

@ApplyOptions<Command.Options>({
	description: 'Admin configuration command',
	preconditions: ['OwnerOnly'],
})
export class AdminConfigCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(
			(builder) =>
				builder //
					.setName(this.name)
					.setDescription(this.description)
					.setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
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
										{ name: 'Github', value: 'github' },
									),
							)
							.addStringOption((option) =>
								option
									.setName('value')
									.setDescription('New value for the field')
									.setRequired(true),
							),
					)
					.addSubcommand((subcommand) =>
						subcommand
							.setName('update_metadata')
							.setDescription('Update metadata field')
							.addStringOption((option) =>
								option
									.setName('field')
									.setDescription('Metadata field to update')
									.setRequired(true)
									.addChoices(
										{ name: 'Top.gg', value: 'topgg' },
										{ name: 'Website', value: 'website' },
										{ name: 'Footer1', value: 'footer1' },
									),
							)
							.addStringOption((option) =>
								option
									.setName('value')
									.setDescription('New value for the metadata field')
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
			case 'update_metadata':
				return this.updateMetadata(interaction);
			default:
				return interaction.reply({
					content: 'Invalid subcommand',
					flags: MessageFlags.Ephemeral,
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
				{ name: 'Github', value: `[${appInfo.github}](${appInfo.github})` },
			);

		const metadataEmbed = this.createMetadataEmbed(appInfo);

		return interaction.reply({
			embeds: [embed, metadataEmbed],
			flags: MessageFlags.Ephemeral,
		});
	}

	private createMetadataEmbed(appInfo: AppInfo) {
		const embed = new EmbedBuilder().setTitle('Metadata');
		console.log(appInfo.metadata);
		if (appInfo.metadata && typeof appInfo.metadata === 'object') {
			embed.addFields(
				Object.entries(appInfo.metadata).map(([key, value]) => ({
					name: key,
					value: value?.toString() ?? 'N/A',
				})),
			);
		} else {
			embed.setDescription('No metadata available');
		}
		return embed;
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
				flags: MessageFlags.Ephemeral,
			});
		} catch (error) {
			this.container.logger.error(error);
			return interaction.reply({
				content: 'An error occurred while updating app info',
				flags: MessageFlags.Ephemeral,
			});
		}
	}

	private async updateMetadata(
		interaction: Command.ChatInputCommandInteraction,
	) {
		const field = interaction.options.getString('field', true);
		const value = interaction.options.getString('value', true);

		try {
			const updatedAppInfo = await AppInfoService.updateMetadata(
				field as keyof PrismaJson.AppInfoMetadata,
				value,
			);

			const metadataEmbed = this.createMetadataEmbed(updatedAppInfo);

			return interaction.reply({
				content: `Successfully updated metadata field "${field}" to "${value}"`,
				embeds: [metadataEmbed],
				flags: MessageFlags.Ephemeral,
			});
		} catch (error) {
			this.container.logger.error(error);
			return interaction.reply({
				content: 'An error occurred while updating metadata',
				flags: MessageFlags.Ephemeral,
			});
		}
	}
}
