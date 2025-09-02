import { pgTable, text, timestamp, boolean, uuid, decimal, integer, pgEnum } from 'drizzle-orm/pg-core';

// Account type enum for financial accounts (aligned with story requirements)
export const accountTypeEnum = pgEnum('account_type', ['REGULAR', 'CASH', 'SAVINGS', 'CREDIT', 'DEBT']);

// Transaction type enum
export const transactionTypeEnum = pgEnum('transaction_type', ['credit', 'debit']);

// Transaction entry type enum (for new transaction system)
export const transactionEntryTypeEnum = pgEnum('transaction_entry_type', ['INCOME', 'EXPENSE', 'TRANSFER']);

// Recurrence frequency enum
export const recurrenceFrequencyEnum = pgEnum('recurrence_frequency', [
  'DAILY', 'WEEKLY', 'BIWEEKLY', 'MONTHLY', 'BIMONTHLY', 'QUARTERLY', 'SEMIANNUALLY', 'ANNUALLY'
]);

export const user = pgTable('user', {
	id: text('id').primaryKey(),
	name: text('name').notNull(),
	email: text('email').notNull().unique(),
	emailVerified: boolean('email_verified')
		.$defaultFn(() => false)
		.notNull(),
	image: text('image'),
	createdAt: timestamp('created_at')
		.$defaultFn(() => /* @__PURE__ */ new Date())
		.notNull(),
	updatedAt: timestamp('updated_at')
		.$defaultFn(() => /* @__PURE__ */ new Date())
		.notNull(),
});

export const session = pgTable('session', {
	id: text('id').primaryKey(),
	expiresAt: timestamp('expires_at').notNull(),
	token: text('token').notNull().unique(),
	createdAt: timestamp('created_at').notNull(),
	updatedAt: timestamp('updated_at').notNull(),
	ipAddress: text('ip_address'),
	userAgent: text('user_agent'),
	userId: text('user_id')
		.notNull()
		.references(() => user.id, { onDelete: 'cascade' }),
});

export const account = pgTable('account', {
	id: text('id').primaryKey(),
	accountId: text('account_id').notNull(),
	providerId: text('provider_id').notNull(),
	userId: text('user_id')
		.notNull()
		.references(() => user.id, { onDelete: 'cascade' }),
	accessToken: text('access_token'),
	refreshToken: text('refresh_token'),
	idToken: text('id_token'),
	accessTokenExpiresAt: timestamp('access_token_expires_at'),
	refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
	scope: text('scope'),
	password: text('password'),
	createdAt: timestamp('created_at').notNull(),
	updatedAt: timestamp('updated_at').notNull(),
});

export const verification = pgTable('verification', {
	id: text('id').primaryKey(),
	identifier: text('identifier').notNull(),
	value: text('value').notNull(),
	expiresAt: timestamp('expires_at').notNull(),
	createdAt: timestamp('created_at').$defaultFn(
		() => /* @__PURE__ */ new Date(),
	),
	updatedAt: timestamp('updated_at').$defaultFn(
		() => /* @__PURE__ */ new Date(),
	),
});

// Financial accounts table
export const financialAccount = pgTable('financial_account', {
	id: uuid('id').defaultRandom().primaryKey(),
	name: text('name').notNull(),
	type: accountTypeEnum('type').notNull(),
	initialBalance: decimal('initial_balance', { precision: 15, scale: 2 }).notNull().default('0.00'),
	description: text('description'),
	includeInNetWorth: boolean('include_in_net_worth').notNull().default(true),
	userId: text('user_id')
		.notNull()
		.references(() => user.id, { onDelete: 'cascade' }),
	isActive: boolean('is_active').notNull().default(true),
	createdAt: timestamp('created_at')
		.$defaultFn(() => new Date())
		.notNull(),
	updatedAt: timestamp('updated_at')
		.$defaultFn(() => new Date())
		.notNull(),
});

// Transactions table
export const transaction = pgTable('transaction', {
	id: uuid('id').defaultRandom().primaryKey(),
	accountId: uuid('account_id')
		.notNull()
		.references(() => financialAccount.id, { onDelete: 'cascade' }),
	amount: decimal('amount', { precision: 12, scale: 2 }).notNull(),
	type: transactionTypeEnum('type').notNull(),
	description: text('description').notNull(),
	category: text('category'),
	date: timestamp('date').notNull(),
	userId: text('user_id')
		.notNull()
		.references(() => user.id, { onDelete: 'cascade' }),
	createdAt: timestamp('created_at')
		.$defaultFn(() => new Date())
		.notNull(),
	updatedAt: timestamp('updated_at')
		.$defaultFn(() => new Date())
		.notNull(),
});

// Account balances table for current balances
export const accountBalance = pgTable('account_balance', {
	id: uuid('id').defaultRandom().primaryKey(),
	accountId: uuid('account_id')
		.notNull()
		.references(() => financialAccount.id, { onDelete: 'cascade' })
		.unique(),
	currentBalance: decimal('current_balance', { precision: 12, scale: 2 }).notNull().default('0.00'),
	availableBalance: decimal('available_balance', { precision: 12, scale: 2 }),
	lastCalculated: timestamp('last_calculated')
		.$defaultFn(() => new Date())
		.notNull(),
	version: integer('version').notNull().default(1),
});

// Balance history table for audit trail
export const balanceHistory = pgTable('balance_history', {
	id: uuid('id').defaultRandom().primaryKey(),
	accountId: uuid('account_id')
		.notNull()
		.references(() => financialAccount.id, { onDelete: 'cascade' }),
	transactionId: uuid('transaction_id')
		.references(() => transaction.id, { onDelete: 'cascade' }),
	previousBalance: decimal('previous_balance', { precision: 12, scale: 2 }).notNull(),
	newBalance: decimal('new_balance', { precision: 12, scale: 2 }).notNull(),
	changeAmount: decimal('change_amount', { precision: 12, scale: 2 }).notNull(),
	changeType: transactionTypeEnum('change_type').notNull(),
	calculatedAt: timestamp('calculated_at')
		.$defaultFn(() => new Date())
		.notNull(),
});

// Categories table for transaction categorization
export const category = pgTable('category', {
	id: uuid('id').defaultRandom().primaryKey(),
	userId: text('user_id')
		.references(() => user.id, { onDelete: 'cascade' }),
	name: text('name').notNull(),
	parentId: uuid('parent_id'),
	color: text('color'),
	isSystem: boolean('is_system').notNull().default(false),
	isActive: boolean('is_active').notNull().default(true),
	transactionCount: integer('transaction_count').notNull().default(0),
	createdAt: timestamp('created_at')
		.$defaultFn(() => new Date())
		.notNull(),
	updatedAt: timestamp('updated_at')
		.$defaultFn(() => new Date())
		.notNull(),
});

// Recurring transactions template table
export const recurringTransaction = pgTable('recurring_transaction', {
	id: uuid('id').defaultRandom().primaryKey(),
	userId: text('user_id')
		.notNull()
		.references(() => user.id, { onDelete: 'cascade' }),
	accountId: uuid('account_id')
		.notNull()
		.references(() => financialAccount.id, { onDelete: 'cascade' }),
	name: text('name').notNull(),
	amount: decimal('amount', { precision: 12, scale: 2 }).notNull(),
	type: transactionEntryTypeEnum('type').notNull(),
	categoryId: uuid('category_id')
		.references(() => category.id, { onDelete: 'set null' }),
	frequency: recurrenceFrequencyEnum('frequency').notNull(),
	startDate: timestamp('start_date').notNull(),
	endDate: timestamp('end_date'),
	nextDueDate: timestamp('next_due_date').notNull(),
	isActive: boolean('is_active').notNull().default(true),
	autoGenerate: boolean('auto_generate').notNull().default(false),
	createdAt: timestamp('created_at')
		.$defaultFn(() => new Date())
		.notNull(),
	updatedAt: timestamp('updated_at')
		.$defaultFn(() => new Date())
		.notNull(),
});

// Enhanced transactions table with new entry system support
export const transactionEntry = pgTable('transaction_entry', {
	id: uuid('id').defaultRandom().primaryKey(),
	accountId: uuid('account_id')
		.notNull()
		.references(() => financialAccount.id, { onDelete: 'cascade' }),
	amount: decimal('amount', { precision: 12, scale: 2 }).notNull(),
	type: transactionEntryTypeEnum('type').notNull(),
	description: text('description').notNull(),
	categoryId: uuid('category_id')
		.references(() => category.id, { onDelete: 'set null' }),
	date: timestamp('date').notNull(),
	notes: text('notes'),
	transferPairId: uuid('transfer_pair_id'),
	recurringTransactionId: uuid('recurring_transaction_id')
		.references(() => recurringTransaction.id, { onDelete: 'set null' }),
	isRecurring: boolean('is_recurring').notNull().default(false),
	userId: text('user_id')
		.notNull()
		.references(() => user.id, { onDelete: 'cascade' }),
	createdAt: timestamp('created_at')
		.$defaultFn(() => new Date())
		.notNull(),
	updatedAt: timestamp('updated_at')
		.$defaultFn(() => new Date())
		.notNull(),
});
