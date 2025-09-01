import { db } from '@/db';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { passwordSchema } from './validation';
import {
	sendEmail,
	getVerificationEmailTemplate,
	getPasswordResetEmailTemplate,
} from './email';
import { config } from './config';
import { user, session, account, verification } from '@/db/schema';

export const auth = betterAuth({
	secret: config.BETTER_AUTH_SECRET,
	database: drizzleAdapter(db, {
		provider: 'pg',
		schema: {
			user,
			session,
			account,
			verification,
		},
	}),

	socialProviders: {
		google: {
			clientId: config.GOOGLE_CLIENT_ID!,
			clientSecret: config.GOOGLE_CLIENT_SECRET!,
			accessType: 'offline',
			prompt: 'select_account consent',
		},
	},
	emailAndPassword: {
		enabled: true,
		// requireEmailVerification: true, // Only if you want to block login completely
		async sendResetPassword({ user, url }) {
			const { html, text } = getPasswordResetEmailTemplate(url, user.name);
			await sendEmail({
				to: user.email,
				subject: 'Reset your Expensia password',
				html,
				text,
			});
		},
	},
	emailVerification: {
		sendOnSignUp: true,
		autoSignInAfterVerification: true,
		async sendVerificationEmail({ user, url }) {
			const { html, text } = getVerificationEmailTemplate(url, user.name);
			await sendEmail({
				to: user.email,
				subject: 'Verify your Expensia account',
				html,
				text,
			});
		},
	},
	hooks: {
		before: createAuthMiddleware(async (ctx) => {
			if (
				ctx.path === '/sign-up/email' ||
				ctx.path === '/reset-password' ||
				ctx.path === '/change-password'
			) {
				const password = ctx.body.password || ctx.body.newPassword;
				const { error } = passwordSchema.safeParse(password);
				if (error) {
					throw new APIError('BAD_REQUEST', {
						message: 'Password not strong enough',
					});
				}
			}
		}),
	},
});

export type Session = typeof auth.$Infer.Session;
export type User = typeof auth.$Infer.Session.user;
