import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { transactionEntry, financialAccount, accountBalance, balanceHistory } from '@/db/schema';
import { transactionEntrySchema } from '@/lib/validation';
import { eq, and, desc } from 'drizzle-orm';
import { ZodError } from 'zod';
import { CacheManager } from '@/lib/cache';

// POST /api/transactions - Create new transaction
export async function POST(request: NextRequest) {
	try {
		const session = await auth.api.getSession({ headers: request.headers });

		if (!session || !session.user) {
			return NextResponse.json(
				{ error: 'Unauthorized', message: 'Please log in to continue' },
				{ status: 401 }
			);
		}

		const body = await request.json();
		const validatedData = transactionEntrySchema.parse(body);

		// Verify account exists and belongs to user
		const account = await db
			.select()
			.from(financialAccount)
			.where(
				and(
					eq(financialAccount.id, validatedData.accountId),
					eq(financialAccount.userId, session.user.id),
					eq(financialAccount.isActive, true)
				)
			)
			.limit(1);

		if (account.length === 0) {
			return NextResponse.json(
				{
					error: 'Account Not Found',
					message: 'The selected account was not found or is inactive.',
				},
				{ status: 404 }
			);
		}

		// Start transaction for atomic operations
		const result = await db.transaction(async (tx) => {
			// Create the transaction
			const newTransactionResult = await tx
				.insert(transactionEntry)
				.values({
					accountId: validatedData.accountId,
					amount: validatedData.amount.toString(),
					type: validatedData.type,
					description: validatedData.description,
					categoryId: validatedData.categoryId || null,
					date: validatedData.date,
					notes: validatedData.notes || null,
					userId: session.user.id,
				})
				.returning();

			const newTransaction = Array.isArray(newTransactionResult) ? newTransactionResult[0] : newTransactionResult;

			// Get current balance
			const currentBalanceRecord = await tx
				.select()
				.from(accountBalance)
				.where(eq(accountBalance.accountId, validatedData.accountId))
				.limit(1);

			const currentBalance = currentBalanceRecord.length > 0
				? parseFloat(currentBalanceRecord[0].currentBalance)
				: parseFloat(account[0].initialBalance);

			// Calculate new balance based on transaction type
			let newBalance = currentBalance;
			switch (validatedData.type) {
				case 'INCOME':
					newBalance = currentBalance + validatedData.amount;
					break;
				case 'EXPENSE':
					newBalance = currentBalance - validatedData.amount;
					break;
				case 'TRANSFER':
					// For now, treat as expense (will be enhanced in transfer system)
					newBalance = currentBalance - validatedData.amount;
					break;
			}

			// Update account balance
			if (currentBalanceRecord.length > 0) {
				await tx
					.update(accountBalance)
					.set({
						currentBalance: newBalance.toString(),
						lastCalculated: new Date(),
						version: currentBalanceRecord[0].version + 1,
					})
					.where(eq(accountBalance.accountId, validatedData.accountId));
			} else {
				// Create initial balance record
				await tx
					.insert(accountBalance)
					.values({
						accountId: validatedData.accountId,
						currentBalance: newBalance.toString(),
						lastCalculated: new Date(),
						version: 1,
					});
			}

			// Record balance history
			await tx
				.insert(balanceHistory)
				.values({
					accountId: validatedData.accountId,
					transactionId: newTransaction.id,
					previousBalance: currentBalance.toString(),
					newBalance: newBalance.toString(),
					changeAmount: validatedData.amount.toString(),
					changeType: validatedData.type === 'INCOME' ? 'credit' : 'debit',
				});

			return {
				transaction: newTransaction,
				balanceImpact: {
					previousBalance: currentBalance.toString(),
					newBalance: newBalance.toString(),
					changeAmount: validatedData.amount.toString(),
				}
			};
		});

		// Invalidate caches
		CacheManager.revalidateAccounts();
		
		return NextResponse.json(
			{
				success: true,
				message: 'Transaction created successfully',
				transaction: {
					id: result.transaction.id,
					accountId: result.transaction.accountId,
					amount: result.transaction.amount,
					type: result.transaction.type,
					description: result.transaction.description,
					categoryId: result.transaction.categoryId,
					date: result.transaction.date,
					notes: result.transaction.notes,
					userId: result.transaction.userId,
					createdAt: result.transaction.createdAt,
					updatedAt: result.transaction.updatedAt,
					balanceImpact: result.balanceImpact,
				},
			},
			{ status: 201 }
		);
	} catch (error) {
		if (error instanceof ZodError) {
			return NextResponse.json(
				{
					error: 'Validation Error',
					message: 'Please check your transaction information and try again.',
					details: error.issues.map((err) => ({
						field: err.path.join('.'),
						message: err.message,
					})),
				},
				{ status: 400 }
			);
		}

		console.error('Transaction creation error:', error);
		return NextResponse.json(
			{
				error: 'Server Error',
				message: 'Something went wrong. Please try again or contact support.',
			},
			{ status: 500 }
		);
	}
}

// GET /api/transactions - List user transactions
export async function GET(request: NextRequest) {
	try {
		const session = await auth.api.getSession({ headers: request.headers });

		if (!session || !session.user) {
			return NextResponse.json(
				{ error: 'Unauthorized', message: 'Please log in to continue' },
				{ status: 401 }
			);
		}

		const { searchParams } = new URL(request.url);
		const accountId = searchParams.get('accountId');
		const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100);
		const offset = parseInt(searchParams.get('offset') || '0');

		// Build query conditions
		const whereConditions = [eq(transactionEntry.userId, session.user.id)];
		
		if (accountId) {
			whereConditions.push(eq(transactionEntry.accountId, accountId));
		}

		// Query transactions with account information
		const transactions = await db
			.select({
				id: transactionEntry.id,
				accountId: transactionEntry.accountId,
				accountName: financialAccount.name,
				amount: transactionEntry.amount,
				type: transactionEntry.type,
				description: transactionEntry.description,
				categoryId: transactionEntry.categoryId,
				date: transactionEntry.date,
				notes: transactionEntry.notes,
				createdAt: transactionEntry.createdAt,
				updatedAt: transactionEntry.updatedAt,
			})
			.from(transactionEntry)
			.innerJoin(financialAccount, eq(transactionEntry.accountId, financialAccount.id))
			.where(and(...whereConditions))
			.orderBy(desc(transactionEntry.date), desc(transactionEntry.createdAt))
			.limit(limit)
			.offset(offset);

		return NextResponse.json({
			success: true,
			transactions,
			pagination: {
				limit,
				offset,
				total: transactions.length, // TODO: Add actual count query
			}
		});
	} catch (error) {
		console.error('Transaction listing error:', error);
		return NextResponse.json(
			{
				error: 'Server Error',
				message: 'Unable to load transactions. Please try again.',
			},
			{ status: 500 }
		);
	}
}