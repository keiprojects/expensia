/**
 * Environment configuration with validation and type safety
 * All environment variables should be accessed through this config
 */

import { z } from 'zod';

const configSchema = z.object({
	// Database
	DATABASE_URL: z.string().url('DATABASE_URL must be a valid URL'),
	
	// Authentication
	BETTER_AUTH_SECRET: z.string().min(1, 'BETTER_AUTH_SECRET is required'),
	GOOGLE_CLIENT_ID: z.string().optional(),
	GOOGLE_CLIENT_SECRET: z.string().optional(),
	
	// Email
	RESEND_API_KEY: z.string().min(1, 'RESEND_API_KEY is required'),
	
	// Application
	NEXT_PUBLIC_APP_URL: z.string().url().optional().default('http://localhost:3000'),
	NODE_ENV: z.enum(['development', 'production', 'test']).optional().default('development'),
});

// Validate environment variables at startup
function getConfig() {
	try {
		return configSchema.parse({
			DATABASE_URL: process.env.DATABASE_URL,
			BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
			GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
			GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
			RESEND_API_KEY: process.env.RESEND_API_KEY,
			NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
			NODE_ENV: process.env.NODE_ENV,
		});
	} catch (error) {
		console.error('❌ Invalid environment configuration:');
		if (error instanceof z.ZodError) {
			error.issues.forEach((issue) => {
				console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
			});
		}
		process.exit(1);
	}
}

export const config = getConfig();
export type Config = z.infer<typeof configSchema>;