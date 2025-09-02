'use client';

import { useState, useEffect, useCallback } from 'react';
import { DashboardSummaryResponse } from '@/types/financial';

export interface UseDashboardOptions {
	initialData?: DashboardSummaryResponse;
	refetchInterval?: number;
	perspective?: 'netWorth' | 'liquidAssets' | 'debtFree';
}

export function useDashboard(options: UseDashboardOptions = {}) {
	const { initialData, refetchInterval = 30000, perspective = 'netWorth' } = options;
	
	const [data, setData] = useState<DashboardSummaryResponse | null>(initialData || null);
	const [isLoading, setIsLoading] = useState(!initialData);
	const [error, setError] = useState<string | null>(null);
	const [lastFetch, setLastFetch] = useState<Date>(new Date());

	const fetchDashboard = useCallback(async (currentPerspective?: 'netWorth' | 'liquidAssets' | 'debtFree') => {
		try {
			setIsLoading(true);
			setError(null);

			const params = new URLSearchParams();
			if (currentPerspective) {
				params.set('perspective', currentPerspective);
			}

			const response = await fetch(`/api/dashboard/summary?${params.toString()}`);
			
			if (!response.ok) {
				throw new Error(response.status === 401 ? 'Authentication required' : 'Failed to load dashboard data');
			}

			const dashboardData: DashboardSummaryResponse = await response.json();
			setData(dashboardData);
			setLastFetch(new Date());
			
			return dashboardData;
		} catch (err) {
			const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
			setError(errorMessage);
			throw new Error(errorMessage);
		} finally {
			setIsLoading(false);
		}
	}, []);

	const refetch = useCallback((newPerspective?: 'netWorth' | 'liquidAssets' | 'debtFree') => {
		return fetchDashboard(newPerspective || perspective);
	}, [fetchDashboard, perspective]);

	const updateBalanceCache = useCallback((accountId: string, newBalance: number) => {
		if (!data) return;

		setData(prevData => {
			if (!prevData) return prevData;

			// Find the account being updated for notification
			const targetAccount = prevData.accountSummaries.find(acc => acc.id === accountId);
			const previousBalance = targetAccount?.currentBalance || 0;

			// Update account summary
			const updatedAccountSummaries = prevData.accountSummaries.map(account => 
				account.id === accountId 
					? { ...account, currentBalance: newBalance, lastTransactionDate: new Date() }
					: account
			);

			// Recalculate totals
			const balanceByType = { ...prevData.balanceByType };
			if (targetAccount) {
				// Recalculate for this account type
				const typeAccounts = updatedAccountSummaries.filter(acc => acc.type === targetAccount.type);
				balanceByType[targetAccount.type] = typeAccounts.reduce((sum, acc) => sum + acc.currentBalance, 0);
			}

			// Recalculate total balance based on perspective
			let totalBalance = 0;
			const perspectiveConfigs = {
				netWorth: ['REGULAR', 'CASH', 'SAVINGS', 'CREDIT', 'DEBT'],
				liquidAssets: ['REGULAR', 'CASH', 'SAVINGS'],
				debtFree: ['REGULAR', 'CASH', 'SAVINGS'],
			};

			const includeTypes = perspectiveConfigs[prevData.perspective];
			updatedAccountSummaries.forEach((account) => {
				if (!includeTypes.includes(account.type)) return;
				
				if (prevData.perspective === 'netWorth' && account.includeInNetWorth) {
					if (account.type === 'CREDIT') {
						totalBalance += Math.min(0, account.currentBalance);
					} else if (account.type === 'DEBT') {
						totalBalance -= Math.max(0, account.currentBalance);
					} else {
						totalBalance += account.currentBalance;
					}
				} else if (prevData.perspective === 'liquidAssets' || prevData.perspective === 'debtFree') {
					totalBalance += account.currentBalance;
				}
			});

			// Emit balance update event if there was a change
			if (targetAccount && previousBalance !== newBalance && typeof window !== 'undefined') {
				const changeAmount = newBalance - previousBalance;
				const event = new CustomEvent('dashboard:balanceUpdate', {
					detail: {
						accountId,
						accountName: targetAccount.name,
						previousBalance,
						newBalance,
						changeAmount,
						timestamp: new Date(),
					},
				});
				window.dispatchEvent(event);
			}

			return {
				...prevData,
				accountSummaries: updatedAccountSummaries,
				balanceByType,
				totalBalance: parseFloat(totalBalance.toFixed(2)),
			};
		});
	}, [data]);

	// Initial fetch
	useEffect(() => {
		if (!initialData) {
			fetchDashboard(perspective);
		}
	}, [fetchDashboard, initialData, perspective]);

	// Auto-refresh interval
	useEffect(() => {
		if (refetchInterval > 0) {
			const interval = setInterval(() => {
				fetchDashboard(perspective);
			}, refetchInterval);

			return () => clearInterval(interval);
		}
	}, [fetchDashboard, perspective, refetchInterval]);

	return {
		data,
		isLoading,
		error,
		lastFetch,
		refetch,
		updateBalanceCache,
		// Computed values for convenience
		hasAccounts: data ? data.accountSummaries.length > 0 : false,
		hasMultipleAccounts: data ? data.accountSummaries.length > 1 : false,
		isEmpty: data ? data.accountSummaries.length === 0 : true,
	};
}