import { Resend } from 'resend';
import { config } from './config';

const resend = new Resend(config.RESEND_API_KEY);

interface SendEmailValues {
	to: string;
	subject: string;
	html: string;
	text: string;
}

export async function sendEmail({ to, subject, html, text }: SendEmailValues) {
	await resend.emails.send({
		from: 'Expensia <noreply@expensia.keiprojects.com>',
		to,
		subject,
		html,
		text,
	});
}

export function getVerificationEmailTemplate(url: string, userName?: string) {
	const html = `
		<!DOCTYPE html>
		<html>
		<head>
			<meta charset="utf-8">
			<meta name="viewport" content="width=device-width, initial-scale=1.0">
			<title>Verify your Expensia account</title>
			<style>
				body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; background-color: #f8fafc; }
				.container { max-width: 600px; margin: 0 auto; background: white; }
				.header { background: #0f172a; padding: 24px; text-align: center; }
				.logo { color: white; font-size: 24px; font-weight: bold; text-decoration: none; }
				.content { padding: 32px 24px; }
				.button { display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500; }
				.footer { padding: 24px; background: #f1f5f9; text-align: center; font-size: 14px; color: #64748b; }
			</style>
		</head>
		<body>
			<div class="container">
				<div class="header">
					<a href="#" class="logo">💰 Expensia</a>
				</div>
				<div class="content">
					<h1>Verify your email address</h1>
					<p>Hi${userName ? ` ${userName}` : ''},</p>
					<p>Thanks for signing up for Expensia! Please verify your email address by clicking the button below:</p>
					<p style="margin: 32px 0;">
						<a href="${url}" class="button">Verify Email Address</a>
					</p>
					<p>If the button doesn't work, you can copy and paste this link into your browser:</p>
					<p style="word-break: break-all; color: #3b82f6;">${url}</p>
					<p>This verification link will expire in 24 hours.</p>
					<p>If you didn't create an account with Expensia, you can safely ignore this email.</p>
				</div>
				<div class="footer">
					<p>© ${new Date().getFullYear()} Expensia. All rights reserved.</p>
				</div>
			</div>
		</body>
		</html>
	`;

	const text = `Verify your Expensia account

Hi${userName ? ` ${userName}` : ''},

Thanks for signing up for Expensia! Please verify your email address by clicking the link below:

${url}

This verification link will expire in 24 hours.

If the link doesn't work, copy and paste it into your browser.

If you didn't create an account with Expensia, you can safely ignore this email.

© ${new Date().getFullYear()} Expensia. All rights reserved.`;

	return { html, text };
}

export function getPasswordResetEmailTemplate(url: string, userName?: string) {
	const html = `
		<!DOCTYPE html>
		<html>
		<head>
			<meta charset="utf-8">
			<meta name="viewport" content="width=device-width, initial-scale=1.0">
			<title>Reset your Expensia password</title>
			<style>
				body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; background-color: #f8fafc; }
				.container { max-width: 600px; margin: 0 auto; background: white; }
				.header { background: #0f172a; padding: 24px; text-align: center; }
				.logo { color: white; font-size: 24px; font-weight: bold; text-decoration: none; }
				.content { padding: 32px 24px; }
				.button { display: inline-block; background: #dc2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500; }
				.footer { padding: 24px; background: #f1f5f9; text-align: center; font-size: 14px; color: #64748b; }
				.warning { background: #fef2f2; border: 1px solid #fecaca; padding: 16px; border-radius: 6px; margin: 16px 0; }
			</style>
		</head>
		<body>
			<div class="container">
				<div class="header">
					<a href="#" class="logo">💰 Expensia</a>
				</div>
				<div class="content">
					<h1>Reset your password</h1>
					<p>Hi${userName ? ` ${userName}` : ''},</p>
					<p>We received a request to reset the password for your Expensia account. Click the button below to create a new password:</p>
					<p style="margin: 32px 0;">
						<a href="${url}" class="button">Reset Password</a>
					</p>
					<p>If the button doesn't work, you can copy and paste this link into your browser:</p>
					<p style="word-break: break-all; color: #dc2626;">${url}</p>
					<div class="warning">
						<p><strong>Security Notice:</strong> This reset link will expire in 1 hour for your security.</p>
					</div>
					<p>If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.</p>
				</div>
				<div class="footer">
					<p>© ${new Date().getFullYear()} Expensia. All rights reserved.</p>
					<p>If you have concerns about this email, please contact our support team.</p>
				</div>
			</div>
		</body>
		</html>
	`;

	const text = `Reset your Expensia password

Hi${userName ? ` ${userName}` : ''},

We received a request to reset the password for your Expensia account. Click the link below to create a new password:

${url}

This reset link will expire in 1 hour for your security.

If the link doesn't work, copy and paste it into your browser.

If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.

If you have concerns about this email, please contact our support team.

© ${new Date().getFullYear()} Expensia. All rights reserved.`;

	return { html, text };
}
