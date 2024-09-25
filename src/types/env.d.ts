declare namespace NodeJS {
	interface ProcessEnv {
		DISCORD_TOKEN: string;
		OWNERS: string;
		NODE_ENV: 'development' | 'production' | 'test';
	}
}
