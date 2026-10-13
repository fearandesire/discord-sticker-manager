import { AllFlowsPrecondition } from '@sapphire/framework';
import type {
	APIInteractionGuildMember,
	ChatInputCommandInteraction,
	ContextMenuCommandInteraction,
	GuildMember,
	Message,
} from 'discord.js';
import { PermissionFlagsBits, PermissionsBitField } from 'discord.js';

export class CanManageStickersCondition extends AllFlowsPrecondition {
	public override async messageRun(message: Message) {
		return this.checkPermissions(message.member);
	}

	public override async chatInputRun(interaction: ChatInputCommandInteraction) {
		return this.checkPermissions(interaction.member);
	}

	public override async contextMenuRun(
		interaction: ContextMenuCommandInteraction,
	) {
		return this.checkPermissions(interaction.member);
	}

	private async checkPermissions(
		member: GuildMember | APIInteractionGuildMember | null,
	) {
		const permissions =
			typeof member?.permissions === 'string'
				? new PermissionsBitField(BigInt(member.permissions))
				: member?.permissions;
		if (permissions?.has(PermissionFlagsBits.ManageGuildExpressions)) {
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
