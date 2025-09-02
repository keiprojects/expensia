'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
// import { Badge } from '@/components/ui/badge';
import { 
	Wallet, 
	PiggyBank, 
	CreditCard, 
	Receipt,
	Building,
	Plus,
	// ArrowRight,
	TrendingUp,
	TrendingDown
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { AccountListResponse } from '@/types/financial';
import Link from 'next/link';

const ACCOUNT_TYPE_INFO = {
	REGULAR: { icon: Building, color: 'text-blue-600', label: 'Regular' },
	CASH: { icon: Wallet, color: 'text-green-600', label: 'Cash' },
	SAVINGS: { icon: PiggyBank, color: 'text-teal-600', label: 'Savings' },
	CREDIT: { icon: CreditCard, color: 'text-orange-600', label: 'Credit' },
	DEBT: { icon: Receipt, color: 'text-red-600', label: 'Debt' },
};

export function AccountsOverview() {
	const [accountData, setAccountData] = useState<AccountListResponse | null>(null);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		const fetchAccounts = async () => {
			try {
				const response = await fetch('/api/accounts');
				
				if (response.ok) {
					const data = await response.json();
					setAccountData(data);
				} else {
					console.error('Failed to fetch accounts for overview');
				}
			} catch (error) {
				console.error('Failed to fetch accounts:', error);
			} finally {
				setIsLoading(false);
			}
		};

		fetchAccounts();
	}, []);

	if (isLoading) {
		return (
			<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
				{Array.from({ length: 4 }).map((_, i) => (
					<Card key={i}>
						<CardContent className="p-6">
							<div className="animate-pulse">
								<div className="w-8 h-8 bg-muted rounded mb-2" />
								<div className="w-20 h-4 bg-muted rounded mb-1" />
								<div className="w-16 h-6 bg-muted rounded" />
							</div>
						</CardContent>
					</Card>
				))}
			</div>
		);
	}

	if (!accountData || accountData.totalAccounts === 0) {
		return (
			<Card>
				<CardContent className="flex flex-col items-center justify-center py-8">
					<Wallet className="h-12 w-12 text-muted-foreground mb-4" />
					<h3 className="text-lg font-medium mb-2">No accounts yet</h3>
					<p className="text-muted-foreground mb-4 text-center">
						Create your first account to start tracking your finances
					</p>
					<Button asChild>
						<Link href="/dashboard/accounts">
							<Plus className="h-4 w-4 mr-2" />
							Add Account
						</Link>
					</Button>
				</CardContent>
			</Card>
		);
	}

	// Calculate totals for each account type
	const accountTypeSummary = Object.entries(ACCOUNT_TYPE_INFO).map(([type, info]) => {
		const accounts = accountData.accounts[type as keyof typeof accountData.accounts] || [];
		const activeAccounts = accounts.filter(acc => acc.isActive);
		const totalBalance = activeAccounts.reduce((sum, acc) => sum + parseFloat(acc.balance), 0);
		
		return {
			type,
			info,
			count: activeAccounts.length,
			balance: totalBalance,
		};
	}).filter(item => item.count > 0);

	// Calculate net worth
	const netWorthAccounts = Object.values(accountData.accounts)
		.flat()
		.filter(acc => acc.isActive && acc.includeInNetWorth);
	
	const totalNetWorth = netWorthAccounts.reduce((sum, acc) => {
		const balance = parseFloat(acc.balance);
		// For credit cards, negative balance is debt
		if (acc.type === 'CREDIT') {
			return sum + Math.min(0, balance); // Only count negative balances as debt
		}
		// For debt accounts, positive balance is debt owed
		if (acc.type === 'DEBT') {
			return sum - Math.max(0, balance); // Subtract debt from net worth
		}
		// For regular/cash/savings, positive is asset
		return sum + balance;
	}, 0);

	return (
		<div className="space-y-4">
			{/* Net Worth Summary */}
			<Card>
				<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
					<CardTitle className="text-sm font-medium">Net Worth</CardTitle>
					{totalNetWorth >= 0 ? (
						<TrendingUp className="h-4 w-4 text-green-600" />
					) : (
						<TrendingDown className="h-4 w-4 text-red-600" />
					)}
				</CardHeader>
				<CardContent>
					<div className="text-2xl font-bold">
						{new Intl.NumberFormat('en-PH', {
							style: 'currency',
							currency: 'PHP',
						}).format(totalNetWorth)}
					</div>
					<p className="text-xs text-muted-foreground">
						Across {netWorthAccounts.length} account{netWorthAccounts.length !== 1 ? 's' : ''}
					</p>
				</CardContent>
			</Card>

			{/* Account Type Breakdown */}
			<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
				{accountTypeSummary.map(({ type, info, count, balance }) => {
					const IconComponent = info.icon;
					return (
						<Card key={type}>
							<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
								<CardTitle className="text-sm font-medium">{info.label}</CardTitle>
								<IconComponent className={`h-4 w-4 ${info.color}`} />
							</CardHeader>
							<CardContent>
								<div className="text-2xl font-bold">
									{new Intl.NumberFormat('en-PH', {
										style: 'currency',
										currency: 'PHP',
									}).format(balance)}
								</div>
								<p className="text-xs text-muted-foreground">
									{count} account{count !== 1 ? 's' : ''}
								</p>
							</CardContent>
						</Card>
					);
				})}
			</div>

			{/* Quick Actions */}
			<Card>
				<CardHeader>
					<CardTitle className="text-lg">Account Management</CardTitle>
					<CardDescription>
						Manage your financial accounts and track your money
					</CardDescription>
				</CardHeader>
				<CardContent className="flex flex-col sm:flex-row gap-2">
					<Button asChild className="flex-1">
						<Link href="/dashboard/accounts">
							<Wallet className="h-4 w-4 mr-2" />
							View All Accounts
						</Link>
					</Button>
					<Button asChild variant="outline" className="flex-1">
						<Link href="/dashboard/accounts?tab=create">
							<Plus className="h-4 w-4 mr-2" />
							Add Account
						</Link>
					</Button>
				</CardContent>
			</Card>
		</div>
	);
}