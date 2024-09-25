import { AllFlowsPrecondition } from '@sapphire/framework';
import type {
	ChatInputCommandInteraction,
	ContextMenuCommandInteraction,
	GuildMember,
	Message,
} from 'discord.js';
import { PermissionFlagsBits } from 'discord.js';

export class CanManageStickersCondition extends AllFlowsPrecondition {
	public override async messageRun(message: Message) {
		return this.checkPermissions(message.member);
	}

	public override async chatInputRun(interaction: ChatInputCommandInteraction) {
		return this.checkPermissions(interaction.member as GuildMember);
	}

	public override async contextMenuRun(
		interaction: ContextMenuCommandInteraction,
	) {
		return this.checkPermissions(interaction.member as GuildMember);
	}

	private async checkPermissions(member: GuildMember | null) {
		console.log('Executing Precondition: CanManageStickers');
		if (member?.permissions.has(PermissionFlagsBits.ManageGuildExpressions)) {
			return this.ok();
		}

		return this.error({
			message: 'You do not have permission to manage stickers in this server.',
		});
	}
}

// Required for type safety
declare module '@sapphire/framework' {
	interface Preconditions {
		CanManageStickers: never;
	}
}
