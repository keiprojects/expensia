import z from 'zod';

export const passwordSchema = z
	.string()
	.min(1, { message: 'Password is required' })
	.min(8, { message: 'Password must be at least 8 characters' })
	.regex(/[A-Z]/, { message: 'Password must contain at least one uppercase letter' })
	.regex(/[a-z]/, { message: 'Password must contain at least one lowercase letter' })
	.regex(/[0-9]/, { message: 'Password must contain at least one number' })
	.regex(/[^A-Za-z0-9]/, { message: 'Password must contain at least one special character' });

const emailSchema = z.string()
	.min(1, { message: 'Email is required' })
	.email({ message: 'Please enter a valid email address' });

export const registrationSchema = z.object({
	email: emailSchema,
	password: passwordSchema,
	confirmPassword: z.string().min(1, { message: 'Please confirm your password' }),
	name: z.string()
		.min(1, { message: 'Name is required' })
		.min(2, { message: 'Name must be at least 2 characters' })
		.max(50, { message: 'Name must not exceed 50 characters' })
		.trim(),
	acceptTerms: z.boolean().refine(val => val === true, {
		message: 'You must accept the terms of service'
	})
}).refine((data) => data.password === data.confirmPassword, {
	message: "Passwords don't match",
	path: ["confirmPassword"],
});

export const loginSchema = z.object({
	email: emailSchema,
	password: z.string().min(1, { message: 'Password is required' }),
	rememberMe: z.boolean().optional().default(false),
});

export const forgotPasswordSchema = z.object({
	email: emailSchema
});

export const resetPasswordSchema = z.object({
	token: z.string().min(1, { message: 'Reset token is required' }),
	password: passwordSchema,
	confirmPassword: z.string().min(1, { message: 'Please confirm your password' })
}).refine((data) => data.password === data.confirmPassword, {
	message: "Passwords don't match",
	path: ["confirmPassword"],
});

// Account management schemas (aligned with story requirements)
export const accountTypeSchema = z.enum(['REGULAR', 'CASH', 'SAVINGS', 'CREDIT', 'DEBT']);

export const createAccountSchema = z.object({
	name: z.string()
		.min(1, 'Account name is required')
		.max(100, 'Account name must not exceed 100 characters')
		.regex(/^[a-zA-Z0-9\s\-\.\,\'\&]+$/, 
			'Account name can only contain letters, numbers, spaces, and basic punctuation (-.,\'&)'
		)
		.transform(val => val.trim()),
	type: accountTypeSchema,
	initialBalance: z.coerce.number().refine(val => Number.isFinite(val) && Math.abs(val) < 1e13, {
		message: 'Balance amount is too large'
	}),
	description: z.string()
		.max(500, 'Description must not exceed 500 characters')
		.transform(val => val.trim())
		.optional(),
	includeInNetWorth: z.boolean().default(true)
});

export const updateAccountSchema = z.object({
	name: z.string()
		.min(1, 'Account name is required')
		.max(100, 'Account name must not exceed 100 characters')
		.regex(/^[a-zA-Z0-9\s\-\.\,\'\&]+$/, 
			'Account name can only contain letters, numbers, spaces, and basic punctuation (-.,\'&)'
		)
		.transform(val => val.trim()),
	description: z.string()
		.max(500, 'Description must not exceed 500 characters')
		.transform(val => val.trim())
		.optional(),
	includeInNetWorth: z.boolean()
});

export const accountIdSchema = z.string().uuid('Invalid account ID');
