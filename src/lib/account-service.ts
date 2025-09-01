import { db } from '@/db';
import { financialAccount, transaction, accountBalance } from '@/db/schema';
import { eq, and, sum, sql } from 'drizzle-orm';
import { AccountType } from '@/types/financial';

export type BalancePerspective = 'assets' | 'liabilities' | 'netWorth' | 'all';

export class AccountService {
	/**
	 * Calculate real-time balance for a specific account
	 */
	static async calculateRealTimeBalance(accountId: string): Promise<number> {
		try {
			// Get account details
			const [account] = await db
				.select()
				.from(financialAccount)
				.where(eq(financialAccount.id, accountId))
				.limit(1);

			if (!account) {
				throw new Error('Account not found');
			}

			// Get sum of all transactions for this account
			const [transactionSum] = await db
				.select({
					total: sum(
						sql<string>`CASE 
							WHEN ${transaction.type} = 'credit' THEN ${transaction.amount} 
							ELSE -${transaction.amount} 
						END`
					),
				})
				.from(transaction)
				.where(eq(transaction.accountId, accountId));

			const initialBalance = parseFloat(account.initialBalance);
			const transactionTotal = parseFloat(transactionSum?.total || '0');

			// Account type-specific balance calculation
			return this.interpretBalanceByAccountType(
				account.type,
				initialBalance + transactionTotal
			);
		} catch (error) {
			console.error('Error calculating real-time balance:', error);
			throw new Error('Failed to calculate account balance');
		}
	}

	/**
	 * Get balance perspective for user accounts
	 */
	static async getBalancePerspective(
		userId: string,
		perspective: BalancePerspective = 'netWorth'
	) {
		try {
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

			const balanceData = await Promise.all(
				accounts.map(async (account) => {
					const balance = await this.calculateRealTimeBalance(account.id);
					return {
						accountId: account.id,
						name: account.name,
						type: account.type,
						balance,
						includeInNetWorth: account.includeInNetWorth,
					};
				})
			);

			// Filter based on perspective
			const filteredAccounts = balanceData.filter((account) => {
				if (perspective === 'all') return true;
				if (perspective === 'netWorth') return account.includeInNetWorth;
				if (perspective === 'assets') {
					return ['REGULAR', 'CASH', 'SAVINGS'].includes(account.type);
				}
				if (perspective === 'liabilities') {
					return ['CREDIT', 'DEBT'].includes(account.type);
				}
				return true;
			});

			// Calculate totals
			const assets = filteredAccounts
				.filter((acc) => ['REGULAR', 'CASH', 'SAVINGS'].includes(acc.type))
				.reduce((sum, acc) => sum + acc.balance, 0);

			const liabilities = filteredAccounts
				.filter((acc) => ['CREDIT', 'DEBT'].includes(acc.type))
				.reduce((sum, acc) => {
					// Credit cards: positive balance = available credit (liability is 0)
					// Debt: positive balance = amount owed (liability)
					if (acc.type === 'CREDIT') {
						return sum + Math.max(0, -acc.balance); // Only negative balances count as debt
					}
					return sum + Math.max(0, acc.balance); // Positive debt balance = liability
				}, 0);

			const netWorth = assets - liabilities;

			return {
				perspective,
				accounts: filteredAccounts,
				totals: {
					assets: parseFloat(assets.toFixed(2)),
					liabilities: parseFloat(liabilities.toFixed(2)),
					netWorth: parseFloat(netWorth.toFixed(2)),
				},
				accountCount: filteredAccounts.length,
			};
		} catch (error) {
			console.error('Error getting balance perspective:', error);
			throw new Error('Failed to calculate balance perspective');
		}
	}

	/**
	 * Interpret balance based on account type
	 */
	private static interpretBalanceByAccountType(type: AccountType, balance: number): number {
		switch (type) {
			case 'REGULAR':
			case 'CASH':
			case 'SAVINGS':
				// Positive = asset, negative = overdrawn
				return balance;

			case 'CREDIT':
				// Positive = available credit, negative = debt owed
				// Return as-is; interpretation depends on context
				return balance;

			case 'DEBT':
				// Positive = amount owed, negative = overpayment
				return balance;

			default:
				return balance;
		}
	}

	/**
	 * Update account balance cache
	 */
	static async updateAccountBalanceCache(accountId: string): Promise<void> {
		try {
			const currentBalance = await this.calculateRealTimeBalance(accountId);
			const now = new Date();

			// Upsert balance record
			await db
				.insert(accountBalance)
				.values({
					accountId,
					currentBalance: currentBalance.toString(),
					availableBalance: null, // Could be calculated differently for credit accounts
					lastCalculated: now,
					version: 1,
				})
				.onConflictDoUpdate({
					target: accountBalance.accountId,
					set: {
						currentBalance: currentBalance.toString(),
						lastCalculated: now,
						version: sql`${accountBalance.version} + 1`,
					},
				});
		} catch (error) {
			console.error('Error updating balance cache:', error);
			throw new Error('Failed to update balance cache');
		}
	}

	/**
	 * Validate account name uniqueness for user
	 */
	static async validateAccountNameUnique(
		userId: string,
		name: string,
		excludeAccountId?: string
	): Promise<boolean> {
		try {
			const conditions = [
				eq(financialAccount.userId, userId),
				sql`LOWER(${financialAccount.name}) = LOWER(${name})`,
				eq(financialAccount.isActive, true)
			];

			if (excludeAccountId) {
				conditions.push(sql`${financialAccount.id} != ${excludeAccountId}`);
			}

			const existing = await db
				.select()
				.from(financialAccount)
				.where(and(...conditions))
				.limit(1);
			return existing.length === 0;
		} catch (error) {
			console.error('Error validating account name:', error);
			return false;
		}
	}

	/**
	 * Get account type visual information
	 */
	static getAccountTypeInfo(type: AccountType) {
		const typeInfo = {
			REGULAR: {
				icon: 'Building',
				color: 'blue',
				theme: 'blue',
				description: 'Checking, business, or other general accounts',
			},
			CASH: {
				icon: 'Wallet',
				color: 'green',
				theme: 'green',
				description: 'Physical cash and cash equivalents',
			},
			SAVINGS: {
				icon: 'PigMoney',
				color: 'teal',
				theme: 'teal',
				description: 'Emergency funds, goals, and savings accounts',
			},
			CREDIT: {
				icon: 'CreditCard',
				color: 'orange',
				theme: 'orange',
				description: 'Credit cards and lines of credit',
			},
			DEBT: {
				icon: 'Receipt',
				color: 'red',
				theme: 'red',
				description: 'Loans, mortgages, and other debts',
			},
		};

		return typeInfo[type] || typeInfo.REGULAR;
	}
}