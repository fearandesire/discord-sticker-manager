const assert = require('node:assert/strict');
const { test } = require('node:test');
const Module = require('node:module');
const {
	Collection,
	PermissionFlagsBits,
	GatewayIntentBits,
} = require('discord.js');
const originalLoad = Module._load;
Module._load = function (request, parent, isMain) {
	if (request.endsWith('app-info-service')) return { AppInfoService: {} };
	if (request.endsWith('command-metric-service'))
		return { commandMetricService: {} };
	if (request.endsWith('sticker-service')) return { StickerService: class {} };
	if (request.endsWith('image-processor'))
		return { processImage: async () => {} };
	if (request === '../lib/constants')
		return { appDefaults: { embedColors: { error: 1 } }, topggString: '' };
	if (request === './setup') return { env: {} };
	if (request === './db')
		return {
			createPrismaInstance: () => {
				throw new Error('No live database in tests');
			},
		};
	return originalLoad.call(this, request, parent, isMain);
};
const { AddStickerCommand } = require('../dist/commands/addsticker.js');
const {
	CanManageStickersCondition,
} = require('../dist/preconditions/CanManageStickers.js');
const { CustomClient } = require('../dist/lib/custom-client.js');
Module._load = originalLoad;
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
