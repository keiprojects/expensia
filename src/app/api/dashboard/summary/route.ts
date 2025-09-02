import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { financialAccount, transaction } from '@/db/schema';
import { eq, and, desc } from 'drizzle-orm';
import { AccountService } from '@/lib/account-service';
import { DashboardSummaryResponse, AccountSummary, RecentTransaction, AccountType } from '@/types/financial';

// For user-specific dashboard data, we always generate fresh content
// No need for revalidate when using force-dynamic
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
	try {
		const session = await auth.api.getSession({
			headers: request.headers,
		});
		
		if (!session?.user?.id) {
			return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
		}

		const userId = session.user.id;
		const searchParams = request.nextUrl.searchParams;
		const perspective = (searchParams.get('perspective') as 'netWorth' | 'liquidAssets' | 'debtFree') || 'netWorth';
		
		// Get all active accounts for the user
		const accounts = await db
			.select()
			.from(financialAccount)
			.where(
				and(
					eq(financialAccount.userId, userId),
					eq(financialAccount.isActive, true)
				)
			);

		// Calculate real-time balances and create account summaries
		const accountSummaries: AccountSummary[] = await Promise.all(
			accounts.map(async (account) => {
				const currentBalance = await AccountService.calculateRealTimeBalance(account.id);
				
				// Get last transaction date for this account
				const [lastTransaction] = await db
					.select({ date: transaction.date })
					.from(transaction)
					.where(eq(transaction.accountId, account.id))
					.orderBy(desc(transaction.date))
					.limit(1);

				return {
					id: account.id,
					name: account.name,
					type: account.type,
					currentBalance,
					lastTransactionDate: lastTransaction?.date || null,
					isActive: account.isActive,
					includeInNetWorth: account.includeInNetWorth,
				};
			})
		);

		// Calculate balance by type
		const balanceByType: Record<AccountType, number> = {
			REGULAR: 0,
			CASH: 0,
			SAVINGS: 0,
			CREDIT: 0,
			DEBT: 0,
		};

		accountSummaries.forEach((account) => {
			balanceByType[account.type] += account.currentBalance;
		});

		// Calculate total balance based on perspective
		let totalBalance = 0;
		const perspectiveConfigs = {
			netWorth: ['REGULAR', 'CASH', 'SAVINGS', 'CREDIT', 'DEBT'],
			liquidAssets: ['REGULAR', 'CASH', 'SAVINGS'],
			debtFree: ['REGULAR', 'CASH', 'SAVINGS'],
		};

		const includeTypes = perspectiveConfigs[perspective] as AccountType[];
		accountSummaries.forEach((account) => {
			if (!includeTypes.includes(account.type)) return;
			
			if (perspective === 'netWorth' && account.includeInNetWorth) {
				if (account.type === 'CREDIT') {
					// Credit: negative balance is debt
					totalBalance += Math.min(0, account.currentBalance);
				} else if (account.type === 'DEBT') {
					// Debt: positive balance is liability
					totalBalance -= Math.max(0, account.currentBalance);
				} else {
					// Regular/Cash/Savings: positive is asset
					totalBalance += account.currentBalance;
				}
			} else if (perspective === 'liquidAssets' || perspective === 'debtFree') {
				totalBalance += account.currentBalance;
			}
		});

		// Get recent activity (last 10 transactions across all accounts)
		const recentTransactions = await db
			.select({
				id: transaction.id,
				date: transaction.date,
				description: transaction.description,
				accountId: transaction.accountId,
				amount: transaction.amount,
				type: transaction.type,
				category: transaction.category,
				accountName: financialAccount.name,
			})
			.from(transaction)
			.leftJoin(financialAccount, eq(transaction.accountId, financialAccount.id))
			.where(eq(transaction.userId, userId))
			.orderBy(desc(transaction.date))
			.limit(10);

		const recentActivity: RecentTransaction[] = recentTransactions.map((tx) => ({
			id: tx.id,
			date: tx.date,
			description: tx.description.length > 40 ? tx.description.substring(0, 37) + '...' : tx.description,
			accountName: tx.accountName || 'Unknown Account',
			accountId: tx.accountId,
			amount: parseFloat(tx.amount),
			type: tx.type === 'credit' ? 'INCOME' : 'EXPENSE',
			category: tx.category,
		}));

		const response: DashboardSummaryResponse = {
			totalBalance: parseFloat(totalBalance.toFixed(2)),
			balanceByType,
			accountSummaries,
			recentActivity,
			perspective,
			balanceVisibility: true, // Default to visible, could be user preference
		};

		const nextResponse = NextResponse.json(response);
		
		// Set cache headers for user-specific data (shorter cache for real-time updates)
		nextResponse.headers.set('Cache-Control', 'private, no-cache, no-store, max-age=0');
		
		return nextResponse;
	} catch (error) {
		console.error('Dashboard summary error:', error);
		return NextResponse.json(
			{ error: 'Failed to load dashboard summary' },
			{ status: 500 }
		);
	}
}