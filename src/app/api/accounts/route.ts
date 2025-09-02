import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { financialAccount } from '@/db/schema';
import { createAccountSchema } from '@/lib/validation';
import { eq, and } from 'drizzle-orm';
import { ZodError } from 'zod';
import { CacheManager } from '@/lib/cache';

// POST /api/accounts - Create new account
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
		const validatedData = createAccountSchema.parse(body);

		// Check for duplicate account name (case-insensitive)
		const existingAccount = await db
			.select()
			.from(financialAccount)
			.where(
				and(
					eq(financialAccount.userId, session.user.id),
					eq(financialAccount.name, validatedData.name),
					eq(financialAccount.isActive, true)
				)
			)
			.limit(1);

		if (existingAccount.length > 0) {
			return NextResponse.json(
				{
					error: 'Duplicate Name',
					message: `You already have an account named '${validatedData.name}'. Please choose a different name.`,
				},
				{ status: 400 }
			);
		}

		// Create the account
		const [newAccount] = await db
			.insert(financialAccount)
			.values({
				name: validatedData.name,
				type: validatedData.type,
				initialBalance: validatedData.initialBalance.toString(),
				description: validatedData.description || null,
				includeInNetWorth: validatedData.includeInNetWorth,
				userId: session.user.id,
			})
			.returning();

		// Revalidate all account and dashboard caches
		CacheManager.revalidateAccounts();

		return NextResponse.json(
			{
				success: true,
				message: `Account '${newAccount.name}' created successfully`,
				account: {
					id: newAccount.id,
					name: newAccount.name,
					type: newAccount.type,
					balance: newAccount.initialBalance, // Initially, balance equals initialBalance
					initialBalance: newAccount.initialBalance,
					description: newAccount.description,
					isActive: newAccount.isActive,
					includeInNetWorth: newAccount.includeInNetWorth,
					createdAt: newAccount.createdAt.toISOString(),
					updatedAt: newAccount.updatedAt.toISOString(),
				},
			},
			{ status: 201 }
		);
	} catch (error) {
		if (error instanceof ZodError) {
			return NextResponse.json(
				{
					error: 'Validation Error',
					message: 'Please check your account information and try again.',
					details: error.issues.map((err) => ({
						field: err.path.join('.'),
						message: err.message,
					})),
				},
				{ status: 400 }
			);
		}

		console.error('Account creation error:', error);
		return NextResponse.json(
			{
				error: 'Server Error',
				message: 'Something went wrong. Please try again or contact support.',
			},
			{ status: 500 }
		);
	}
}

// GET /api/accounts - List user accounts  
export const revalidate = 600; // 10 minutes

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
		const includeInactive = searchParams.get('includeInactive') === 'true';

		const whereConditions = [eq(financialAccount.userId, session.user.id)];
		
		if (!includeInactive) {
			whereConditions.push(eq(financialAccount.isActive, true));
		}

		const accounts = await db
			.select()
			.from(financialAccount)
			.where(and(...whereConditions))
			.orderBy(financialAccount.type, financialAccount.name);

		// Group accounts by type
		const groupedAccounts = accounts.reduce((acc, account) => {
			if (!acc[account.type]) {
				acc[account.type] = [];
			}
			acc[account.type].push({
				id: account.id,
				name: account.name,
				type: account.type,
				balance: account.initialBalance, // TODO: Calculate current balance from transactions
				initialBalance: account.initialBalance,
				description: account.description,
				isActive: account.isActive,
				includeInNetWorth: account.includeInNetWorth,
				createdAt: account.createdAt.toISOString(),
				updatedAt: account.updatedAt.toISOString(),
			});
			return acc;
		}, {} as Record<string, unknown[]>);

		const response = NextResponse.json({
			success: true,
			accounts: groupedAccounts,
			totalAccounts: accounts.length,
		});

		// Set cache headers and tags
		response.headers.set('Cache-Control', 'private, s-maxage=300, stale-while-revalidate=600');
		
		// Add cache tags for targeted revalidation
		const userCacheTag = CacheManager.getUserCacheTag(session.user.id, 'ACCOUNTS');
		response.headers.set('Cache-Tags', `accounts,${userCacheTag}`);

		return response;
	} catch (error) {
		console.error('Account listing error:', error);
		return NextResponse.json(
			{
				error: 'Server Error',
				message: 'Unable to load accounts. Please try again.',
			},
			{ status: 500 }
		);
	}
}