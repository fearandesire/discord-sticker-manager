import { join } from 'node:path';
import * as dotenv from 'dotenv';
import { z } from 'zod';
import { srcDir } from './constants';

// Load environment variables
dotenv.config({ path: join(srcDir, '.env') });

// Define and parse environment variables schema
const envSchema = z.object({
	DISCORD_TOKEN: z.string().min(1),
	OWNERS: z.string().transform((val) => val.split(',').map((id) => id.trim())),
	NODE_ENV: z
		.enum(['development', 'production', 'test'])
		.default('development'),
});

// Parse and export environment variables
export const env = envSchema.parse(process.env);
