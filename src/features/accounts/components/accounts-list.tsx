'use client';

import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { AccountCard } from './account-card';
import { 
	Building, 
	Wallet, 
	PiggyBank, 
	CreditCard, 
	Receipt,
	ChevronDown,
	Plus,
	AlertCircle,
	Loader2
} from 'lucide-react';
import { AccountResponse, AccountType, AccountListResponse, FinancialAccount } from '@/types/financial';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';

// Convert AccountResponse to FinancialAccount for AccountCard component
function convertAccountResponseToFinancialAccount(account: AccountResponse): FinancialAccount {
	return {
		id: account.id,
		name: account.name,
		type: account.type,
		initialBalance: account.initialBalance,
		description: account.description,
		includeInNetWorth: account.includeInNetWorth,
		userId: '', // This field isn't available in AccountResponse, using empty string as fallback
		isActive: account.isActive,
		createdAt: new Date(account.createdAt),
		updatedAt: new Date(account.updatedAt),
	};
}

interface AccountsListProps {
	onCreateAccount?: () => void;
	onEditAccount?: (account: AccountResponse) => void;
	onViewTransactions?: (accountId: string) => void;
	onDeactivateAccount?: (account: AccountResponse) => void;
	includeInactive?: boolean;
	className?: string;
}

const ACCOUNT_TYPE_INFO = {
	REGULAR: {
		icon: Building,
		color: 'text-blue-600',
		label: 'Regular Accounts',
		description: 'Checking, business accounts',
	},
	CASH: {
		icon: Wallet,
		color: 'text-green-600',
		label: 'Cash Accounts',
		description: 'Physical cash, petty cash',
	},
	SAVINGS: {
		icon: PiggyBank,
		color: 'text-teal-600',
		label: 'Savings Accounts',
		description: 'Emergency funds, savings goals',
	},
	CREDIT: {
		icon: CreditCard,
		color: 'text-orange-600',
		label: 'Credit Accounts',
		description: 'Credit cards, lines of credit',
	},
	DEBT: {
		icon: Receipt,
		color: 'text-red-600',
		label: 'Debt Accounts',
		description: 'Loans, mortgages',
	},
};

const ACCOUNT_TYPE_ORDER: AccountType[] = ['REGULAR', 'CASH', 'SAVINGS', 'CREDIT', 'DEBT'];

export function AccountsList({ 
	onCreateAccount, 
	onEditAccount, 
	onViewTransactions,
	onDeactivateAccount, 
	includeInactive = false,
	className 
}: AccountsListProps) {
	const [accountData, setAccountData] = useState<AccountListResponse | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [collapsedSections, setCollapsedSections] = useState<Set<AccountType>>(new Set());
	const [refreshTrigger, setRefreshTrigger] = useState(0);
	void setRefreshTrigger; // Acknowledged unused setter - reserved for future refresh functionality

	useEffect(() => {
		const fetchAccounts = async () => {
			try {
				setIsLoading(true);
				setError(null);
				
				const url = new URL('/api/accounts', window.location.origin);
				if (includeInactive) {
					url.searchParams.set('includeInactive', 'true');
				}

				const response = await fetch(url.toString());
				
				if (!response.ok) {
					const errorData = await response.json();
					throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
				}

				const data = await response.json();
				setAccountData(data);
			} catch (err) {
				console.error('Failed to fetch accounts:', err);
				setError('Failed to load accounts. Please try again.');
				toast.error('Failed to load accounts. Please try again.');
			} finally {
				setIsLoading(false);
			}
		};

		fetchAccounts();
	}, [includeInactive, refreshTrigger]);

	const handleDeactivateClick = (account: AccountResponse) => {
		if (onDeactivateAccount) {
			onDeactivateAccount(account);
		}
	};

	const toggleSection = (type: AccountType) => {
		setCollapsedSections(prev => {
			const newSet = new Set(prev);
			if (newSet.has(type)) {
				newSet.delete(type);
			} else {
				newSet.add(type);
			}
			return newSet;
		});
	};

	if (isLoading) {
		return (
			<div className="flex items-center justify-center p-8">
				<Loader2 className="h-8 w-8 animate-spin" />
				<span className="ml-2 text-muted-foreground">Loading accounts...</span>
			</div>
		);
	}

	if (error) {
		return (
			<Card className="p-6">
				<div className="flex items-center space-x-2 text-red-600">
					<AlertCircle className="h-5 w-5" />
					<p>{error}</p>
				</div>
			</Card>
		);
	}

	if (!accountData || accountData.totalAccounts === 0) {
		return (
			<Card className="p-6">
				<div className="text-center">
					<Building className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
					<h3 className="text-lg font-medium text-foreground mb-2">
						No accounts yet
					</h3>
					<p className="text-muted-foreground mb-4">
						Get started by creating your first financial account.
					</p>
					{onCreateAccount && (
						<Button onClick={onCreateAccount}>
							<Plus className="h-4 w-4 mr-2" />
							Create Account
						</Button>
					)}
				</div>
			</Card>
		);
	}

	return (
		<div className={cn('space-y-6', className)}>
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h2 className="text-2xl font-bold">Your Accounts</h2>
					<p className="text-muted-foreground">
						{accountData.totalAccounts} account{accountData.totalAccounts !== 1 ? 's' : ''} total
					</p>
				</div>
				{onCreateAccount && (
					<Button onClick={onCreateAccount} className="min-h-[44px]">
						<Plus className="h-4 w-4 mr-2" />
						New Account
					</Button>
				)}
			</div>

			{/* Account sections */}
			{ACCOUNT_TYPE_ORDER.map((type) => {
				const accounts = accountData.accounts[type] || [];
				if (accounts.length === 0) return null;

				const typeInfo = ACCOUNT_TYPE_INFO[type];
				const IconComponent = typeInfo.icon;
				const isCollapsed = collapsedSections.has(type);
				const activeAccounts = accounts.filter(acc => acc.isActive);
				const inactiveAccounts = accounts.filter(acc => !acc.isActive);

				return (
					<Card key={type} className="overflow-hidden">
						<Collapsible
							open={!isCollapsed}
							onOpenChange={() => toggleSection(type)}
						>
							<CollapsibleTrigger asChild>
								<CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
									<div className="flex items-center justify-between">
										<div className="flex items-center space-x-3">
											<IconComponent className={cn('h-5 w-5', typeInfo.color)} />
											<div>
												<CardTitle className="text-lg">
													{typeInfo.label}
												</CardTitle>
												<p className="text-sm text-muted-foreground">
													{typeInfo.description}
												</p>
											</div>
										</div>
										<div className="flex items-center space-x-2">
											<Badge variant="outline">
												{accounts.length}
											</Badge>
											<ChevronDown className={cn(
												'h-4 w-4 transition-transform',
												isCollapsed && 'transform rotate-180'
											)} />
										</div>
									</div>
								</CardHeader>
							</CollapsibleTrigger>

							<CollapsibleContent>
								<CardContent className="pt-0 space-y-3">
									{/* Active accounts */}
									{activeAccounts.map((account) => (
										<AccountCard
											key={account.id}
											account={convertAccountResponseToFinancialAccount(account)}
											balance={parseFloat(account.balance)}
											onEdit={onEditAccount ? (convertedAccount) => {
												// Find the original account to pass to the callback
												const originalAccount = activeAccounts.find(a => a.id === convertedAccount.id);
												if (originalAccount) onEditAccount(originalAccount);
											} : undefined}
											onDeactivate={() => handleDeactivateClick(account)}
											onViewTransactions={onViewTransactions}
										/>
									))}

									{/* Inactive accounts (if showing) */}
									{includeInactive && inactiveAccounts.length > 0 && (
										<>
											{activeAccounts.length > 0 && (
												<div className="flex items-center space-x-2 py-2">
													<div className="h-px bg-border flex-1" />
													<span className="text-xs text-muted-foreground px-2">
														Inactive
													</span>
													<div className="h-px bg-border flex-1" />
												</div>
											)}
											{inactiveAccounts.map((account) => (
												<AccountCard
													key={account.id}
													account={convertAccountResponseToFinancialAccount(account)}
													balance={parseFloat(account.balance)}
													onEdit={onEditAccount ? (convertedAccount) => {
														// Find the original account to pass to the callback
														const originalAccount = inactiveAccounts.find(a => a.id === convertedAccount.id);
														if (originalAccount) onEditAccount(originalAccount);
													} : undefined}
													onViewTransactions={onViewTransactions}
												/>
											))}
										</>
									)}
								</CardContent>
							</CollapsibleContent>
						</Collapsible>
					</Card>
				);
			})}
		</div>
	);
}