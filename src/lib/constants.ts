import { join } from 'node:path';
import type { ColorResolvable } from 'discord.js';

export const rootDir = join(__dirname, '..', '..');
export const srcDir = join(rootDir, 'src');

const createColorMap = <T extends Record<string, string>>(
	colors: T,
): { [K in keyof T]: ColorResolvable } => {
	return Object.fromEntries(
		Object.entries(colors).map(([key, value]) => [
			key,
			value as ColorResolvable,
		]),
	) as { [K in keyof T]: ColorResolvable };
};

export const appDefaults = {
	embedColors: createColorMap({
		default: '#bed6f3',
		error: '#ad0000',
		success: '#00ff00',
		warning: '#ffff00',
	}),
};

export const supportServerUrl = 'https://discord.gg/SWU9jVWGDe';

export const topggUrl = 'https://top.gg/bot/1288305121909801061#reviews';

export const topggString = `💚 [Give us a review on top.gg!](${topggUrl})`;
