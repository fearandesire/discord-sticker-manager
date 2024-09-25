import { env } from '../lib/setup';

export function logDebug(message: string, ...args: unknown[]): void {
	if (env.NODE_ENV === 'development') {
		console.log(message, ...args);
	}
}
