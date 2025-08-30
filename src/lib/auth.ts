import { db } from '@/db';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { passwordSchema } from './validation';
import { sendEmail } from './email';

export const auth = betterAuth({
	database: drizzleAdapter(db, {
		provider: 'pg',
	}),

	socialProviders: {
		google: {
			clientId: process.env.GOOGLE_CLIENT_ID as string,
			clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
		},
	},
	emailAndPassword: {
		enabled: true,
		// requireEmailVerification: true, // Only if you want to block login completely
		async sendResetPassword({ user, url }) {
			await sendEmail({
				to: user.email,
				subject: 'Reset your password',
				text: `Click the link to reset your password: ${url}`,
			});
		},
	},
	emailVerification: {
		sendOnSignUp: true,
		autoSignInAfterVerification: true,
		async sendVerificationEmail({ user, url }) {
			await sendEmail({
				to: user.email,
				subject: 'Verify your email',
				text: `Click the link to verify your email: ${url}`,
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
