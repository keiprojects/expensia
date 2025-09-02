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

// Transaction Entry System Validation Schemas (Story 2.1)
export const transactionEntryTypeSchema = z.enum(['INCOME', 'EXPENSE', 'TRANSFER']);

export const transactionEntrySchema = z.object({
	accountId: z.string().uuid('Please select a valid account'),
	amount: z.coerce.number()
		.positive('Amount must be greater than 0')
		.max(999999999.99, 'Amount is too large')
		.refine(val => Number.isFinite(val), { message: 'Please enter a valid amount' })
		.refine(val => {
			// Ensure we have at most 2 decimal places
			const str = val.toString();
			const decimalPart = str.split('.')[1];
			return !decimalPart || decimalPart.length <= 2;
		}, { message: 'Amount can have at most 2 decimal places' }),
	type: transactionEntryTypeSchema,
	description: z.string()
		.min(1, 'Description is required')
		.max(255, 'Description must not exceed 255 characters')
		.transform(val => val.trim()),
	categoryId: z.string().uuid('Please select a valid category').optional(),
	date: z.coerce.date()
		.refine(date => date <= new Date(), { message: 'Transaction date cannot be in the future' })
		.refine(date => date >= new Date('1900-01-01'), { message: 'Transaction date is too far in the past' }),
	notes: z.string()
		.max(1000, 'Notes must not exceed 1000 characters')
		.transform(val => val?.trim())
		.optional()
});

// Category validation schemas
export const categorySchema = z.object({
	name: z.string()
		.min(1, 'Category name is required')
		.max(50, 'Category name must not exceed 50 characters')
		.transform(val => val.trim()),
	parentId: z.string().uuid('Invalid parent category').optional(),
	color: z.string()
		.regex(/^#[0-9A-F]{6}$/i, 'Color must be a valid hex color')
		.optional()
});

// Recurring transaction validation schemas
export const recurrenceFrequencySchema = z.enum([
	'DAILY', 'WEEKLY', 'BIWEEKLY', 'MONTHLY', 'BIMONTHLY', 'QUARTERLY', 'SEMIANNUALLY', 'ANNUALLY'
]);

export const recurringTransactionSchema = z.object({
	accountId: z.string().uuid('Please select a valid account'),
	name: z.string()
		.min(1, 'Template name is required')
		.max(100, 'Template name must not exceed 100 characters')
		.transform(val => val.trim()),
	amount: z.coerce.number()
		.positive('Amount must be greater than 0')
		.max(999999999.99, 'Amount is too large')
		.refine(val => Number.isFinite(val), { message: 'Please enter a valid amount' }),
	type: transactionEntryTypeSchema,
	categoryId: z.string().uuid('Please select a valid category').optional(),
	frequency: recurrenceFrequencySchema,
	startDate: z.coerce.date()
		.refine(date => date >= new Date(new Date().setHours(0, 0, 0, 0)), { 
			message: 'Start date cannot be in the past' 
		}),
	endDate: z.coerce.date().optional(),
	autoGenerate: z.boolean().default(false)
}).refine(data => {
	if (data.endDate) {
		return data.endDate > data.startDate;
	}
	return true;
}, {
	message: 'End date must be after start date',
	path: ['endDate']
});

// Draft validation schema (relaxed validation for auto-save)
export const transactionDraftSchema = z.object({
	accountId: z.string().uuid().optional(),
	amount: z.coerce.number().positive().max(999999999.99).optional(),
	type: transactionEntryTypeSchema.optional(),
	description: z.string().max(255).optional(),
	categoryId: z.string().uuid().optional(),
	date: z.coerce.date().optional(),
	notes: z.string().max(1000).optional()
});
