import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { financialAccount, transaction } from '@/db/schema';
import { accountIdSchema } from '@/lib/validation';
import { eq, and, count, sum } from 'drizzle-orm';
import { ZodError } from 'zod';

// POST /api/accounts/[id]/deactivate - Deactivate account (soft delete)
export async function POST(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
		const session = await auth.api.getSession({ headers: request.headers });

		if (!session || !session.user) {
			return NextResponse.json(
				{ error: 'Unauthorized', message: 'Please log in to continue' },
				{ status: 401 }
			);
		}

		const { id } = await params;
		const accountId = accountIdSchema.parse(id);

		// Verify account ownership and get account details
		const [existingAccount] = await db
			.select()
			.from(financialAccount)
			.where(
				and(
					eq(financialAccount.id, accountId),
					eq(financialAccount.userId, session.user.id)
				)
			)
			.limit(1);

		if (!existingAccount) {
			return NextResponse.json(
				{
					error: 'Not Found',
					message: 'Account not found or you do not have permission to modify it.',
				},
				{ status: 404 }
			);
		}

		if (!existingAccount.isActive) {
			return NextResponse.json(
				{
					error: 'Already Deactivated',
					message: 'This account is already deactivated.',
				},
				{ status: 400 }
			);
		}

		// Get transaction count and current balance for the account
		const [accountStats] = await db
			.select({
				transactionCount: count(transaction.id),
				totalTransactions: sum(transaction.amount),
			})
			.from(transaction)
			.where(eq(transaction.accountId, accountId));

		// Calculate current balance (initial + transactions)
		const currentBalance = parseFloat(existingAccount.initialBalance) + 
			parseFloat(accountStats?.totalTransactions || '0');

		// Deactivate the account (soft delete)
		const [deactivatedAccount] = await db
			.update(financialAccount)
			.set({
				isActive: false,
				updatedAt: new Date(),
			})
			.where(eq(financialAccount.id, accountId))
			.returning();

		return NextResponse.json({
			success: true,
			message: `Account '${deactivatedAccount.name}' has been deactivated. All transaction history has been preserved.`,
			account: {
				id: deactivatedAccount.id,
				name: deactivatedAccount.name,
				type: deactivatedAccount.type,
				balance: currentBalance.toFixed(2),
				initialBalance: deactivatedAccount.initialBalance,
				description: deactivatedAccount.description,
				isActive: deactivatedAccount.isActive,
				includeInNetWorth: deactivatedAccount.includeInNetWorth,
				transactionCount: accountStats?.transactionCount || 0,
				deactivatedAt: deactivatedAccount.updatedAt.toISOString(),
			},
		});
	} catch (error) {
		if (error instanceof ZodError) {
			return NextResponse.json(
				{
					error: 'Validation Error',
					message: 'Invalid account ID format.',
				},
				{ status: 400 }
			);
		}

		console.error('Account deactivation error:', error);
		return NextResponse.json(
			{
				error: 'Server Error',
				message: 'Unable to deactivate account. Please try again.',
			},
			{ status: 500 }
		);
	}
}

// POST /api/accounts/[id]/reactivate - Reactivate account
export async function PATCH(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
		const session = await auth.api.getSession({ headers: request.headers });

		if (!session || !session.user) {
			return NextResponse.json(
				{ error: 'Unauthorized', message: 'Please log in to continue' },
				{ status: 401 }
			);
		}

		const { id } = await params;
		const accountId = accountIdSchema.parse(id);

		// Verify account ownership
		const [existingAccount] = await db
			.select()
			.from(financialAccount)
			.where(
				and(
					eq(financialAccount.id, accountId),
					eq(financialAccount.userId, session.user.id)
				)
			)
			.limit(1);

		if (!existingAccount) {
			return NextResponse.json(
				{
					error: 'Not Found',
					message: 'Account not found or you do not have permission to modify it.',
				},
				{ status: 404 }
			);
		}

		if (existingAccount.isActive) {
			return NextResponse.json(
				{
					error: 'Already Active',
					message: 'This account is already active.',
				},
				{ status: 400 }
			);
		}

		// Check for name conflicts with active accounts
		const conflictingAccount = await db
			.select()
			.from(financialAccount)
			.where(
				and(
					eq(financialAccount.userId, session.user.id),
					eq(financialAccount.name, existingAccount.name),
					eq(financialAccount.isActive, true)
				)
			)
			.limit(1);

		if (conflictingAccount.length > 0) {
			return NextResponse.json(
				{
					error: 'Name Conflict',
					message: `You already have an active account named '${existingAccount.name}'. Please rename one of the accounts first.`,
				},
				{ status: 400 }
			);
		}

		// Reactivate the account
		const [reactivatedAccount] = await db
			.update(financialAccount)
			.set({
				isActive: true,
				updatedAt: new Date(),
			})
			.where(eq(financialAccount.id, accountId))
			.returning();

		return NextResponse.json({
			success: true,
			message: `Account '${reactivatedAccount.name}' has been reactivated.`,
			account: {
				id: reactivatedAccount.id,
				name: reactivatedAccount.name,
				type: reactivatedAccount.type,
				balance: reactivatedAccount.initialBalance, // TODO: Calculate current balance from transactions
				initialBalance: reactivatedAccount.initialBalance,
				description: reactivatedAccount.description,
				isActive: reactivatedAccount.isActive,
				includeInNetWorth: reactivatedAccount.includeInNetWorth,
				createdAt: reactivatedAccount.createdAt.toISOString(),
				updatedAt: reactivatedAccount.updatedAt.toISOString(),
			},
		});
	} catch (error) {
		if (error instanceof ZodError) {
			return NextResponse.json(
				{
					error: 'Validation Error',
					message: 'Invalid account ID format.',
				},
				{ status: 400 }
			);
		}

		console.error('Account reactivation error:', error);
		return NextResponse.json(
			{
				error: 'Server Error',
				message: 'Unable to reactivate account. Please try again.',
			},
			{ status: 500 }
		);
	}
}