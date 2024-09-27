import { join } from 'node:path';

export const rootDir = join(__dirname, '..', '..');
export const srcDir = join(rootDir, 'src');

export const appDefaults = {
	embedColors: {
		default: '#0099ff',
		error: '#ff0000',
		success: '#00ff00',
		warning: '#ffff00',
	},
};
