import ansis from 'ansis';

type LogLevel = 'info' | 'error' | 'warn' | 'debug';

// Define a type for the allowed message types
type Loggable = string | number | boolean | object | unknown[];

// Define a type for the levels object
interface LevelColors {
	[key: string]: string;
}

class InternalLogger {
	private levels: LevelColors;

	constructor() {
		// Define log level prefixes and their associated colors
		this.levels = {
			info: ansis.cyan('INFO'),
			error: ansis.red('ERROR'),
			warn: ansis.yellow('WARN'),
		};
	}

	// Updated log function to handle multiple arguments
	private log(level: LogLevel, ...messages: Loggable[]): void {
		// Format timestamp
		const timestamp = `[${new Date().toLocaleTimeString('en-US', { hour12: false })}]`;

		// Prepare the prefix with color based on the level
		const prefix = this.levels[level];

		console.log(`${timestamp} ${prefix}:`);
		for (const message of messages) {
			console.log(this.formatMessage(message));
		}
	}

	// Updated formatMessage method
	private formatMessage(message: Loggable): string {
		return Array.isArray(message)
			? message.map((item) => this.formatMessage(item)).join('\n')
			: JSON.stringify(message, null, 2);
	}

	// Info level log using Loggable
	public info(...messages: Loggable[]): void {
		this.log('info', ...messages);
	}

	// Error level log using Loggable
	public error(...messages: Loggable[]): void {
		this.log('error', ...messages);
	}

	// Warning level log using Loggable
	public warn(...messages: Loggable[]): void {
		this.log('warn', ...messages);
	}

	public debug(...messages: Loggable[]): void {
		this.log('debug', ...messages);
	}
}

const Logger = new InternalLogger();

export { Logger };
