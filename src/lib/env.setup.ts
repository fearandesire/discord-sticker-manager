import * as dotenv from 'dotenv';
import { z } from 'zod';

// Load environment variables
dotenv.config();

// Define and parse environment variables schema
const envSchema = z.object({
	DISCORD_TOKEN: z.string().min(1),
	OWNERS: z.string().transform((val) => val.split(',').map((id) => id.trim())),
	NODE_ENV: z
		.enum(['development', 'production', 'test', 'debug'])
		.default('development'),
	DATABASE_URL: z.string().min(1),
	DIRECT_URL: z.string().min(1),
	APP_NAME: z.string().min(1),
});

// Parse and export environment variables
export const env = envSchema.parse(process.env);
