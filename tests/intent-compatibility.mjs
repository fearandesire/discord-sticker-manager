import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { Collection, GatewayIntentBits, PermissionFlagsBits } from 'discord.js';

mock.module('../dist/lib/services/app-info-service.js', {
	exports: { AppInfoService: {} },
});
mock.module('../dist/services/command-metric-service.js', {
	exports: { commandMetricService: {} },
});
mock.module('../dist/services/sticker-service.js', {
	exports: { StickerService: class {} },
});
mock.module('../dist/utils/image-processor.js', {
	exports: { processImage: async () => Buffer.alloc(0) },
});
mock.module('../dist/lib/constants.js', {
	exports: {
		appDefaults: { embedColors: { error: 1 } },
		topggString: '',
	},
});
mock.module('../dist/lib/setup.js', {
	exports: { env: {} },
});
mock.module('../dist/lib/db/index.js', {
	exports: {
		createPrismaInstance: () => {
			throw new Error('No live database in tests');
		},
	},
});

const { AddStickerCommand } = await import('../dist/commands/addsticker.js');
const { CanManageStickersCondition } = await import(
	'../dist/preconditions/CanManageStickers.js'
);
const { CustomClient } = await import('../dist/lib/custom-client.js');

test('context menu uses selected attachment without fetching restricted message content', async () => {
	const command = Object.create(AddStickerCommand.prototype);
	const attachment = { url: 'https://example.invalid/image.png' };
	command.addAttachmentAsSticker = async (_interaction, selected) => {
		assert.equal(selected, attachment);
		return 'attachment';
	};
	const interaction = {
		deferReply: async () => {},
		isMessageContextMenuCommand: () => true,
		targetMessage: {
			content: '',
			stickers: new Collection(),
			attachments: new Collection([['image', attachment]]),
		},
		channel: {
			messages: {
				fetch: () => {
					throw new Error('Must not refetch');
				},
			},
		},
	};
	assert.equal(await command.contextMenuRun(interaction), 'attachment');
});

test('selected sticker URL content remains available to context menu flow', async () => {
	const command = Object.create(AddStickerCommand.prototype);
	command.addStickerFromUrl = async (_interaction, url) => url;
	const interaction = {
		deferReply: async () => {},
		isMessageContextMenuCommand: () => true,
		targetMessage: { content: 'https://cdn.discordapp.com/stickers/123.png' },
	};
	assert.equal(
		await command.contextMenuRun(interaction),
		interaction.targetMessage.content,
	);
});

test('permissions check raw interaction permissions and deny absent access', async () => {
	const condition = Object.create(CanManageStickersCondition.prototype);
	condition.ok = () => true;
	condition.error = () => false;
	assert.equal(
		await condition.chatInputRun({
			member: {
				permissions: PermissionFlagsBits.ManageGuildExpressions.toString(),
			},
		}),
		true,
	);
	assert.equal(
		await condition.chatInputRun({ member: { permissions: '0' } }),
		false,
	);
	assert.equal(await condition.contextMenuRun({ member: null }), false);
});

test('client connects without privileged intents and keeps available prefix ping compatibility', async () => {
	const client = new CustomClient();
	assert.equal(
		client.options.intents.has(GatewayIntentBits.GuildMembers),
		false,
	);
	assert.equal(
		client.options.intents.has(GatewayIntentBits.MessageContent),
		false,
	);
	assert.equal(client.options.loadMessageCommandListeners, true);
	await client.destroy();
});
