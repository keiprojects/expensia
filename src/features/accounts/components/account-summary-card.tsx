'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
	Building, 
	Wallet, 
	PiggyBank, 
	CreditCard, 
	Receipt,
	Calendar
} from 'lucide-react';
import { AccountType, AccountSummary } from '@/types/financial';
import { formatDistanceToNow } from 'date-fns';

const ACCOUNT_TYPE_CONFIG = {
	REGULAR: { 
		icon: Building, 
		color: 'text-blue-600', 
		bgColor: 'bg-blue-50 dark:bg-blue-950/20',
		label: 'Regular Account',
		formatBalance: (balance: number) => balance >= 0 ? 'positive' : 'overdrawn'
	},
	CASH: { 
		icon: Wallet, 
		color: 'text-green-600', 
		bgColor: 'bg-green-50 dark:bg-green-950/20',
		label: 'Cash Account',
		formatBalance: (balance: number) => balance >= 0 ? 'positive' : 'negative'
	},
	SAVINGS: { 
		icon: PiggyBank, 
		color: 'text-teal-600', 
		bgColor: 'bg-teal-50 dark:bg-teal-950/20',
		label: 'Savings Account',
		formatBalance: (balance: number) => balance >= 0 ? 'positive' : 'negative'
	},
	CREDIT: { 
		icon: CreditCard, 
		color: 'text-orange-600', 
		bgColor: 'bg-orange-50 dark:bg-orange-950/20',
		label: 'Credit Account',
		formatBalance: (balance: number) => balance >= 0 ? 'available' : 'debt'
	},
	DEBT: { 
		icon: Receipt, 
		color: 'text-red-600', 
		bgColor: 'bg-red-50 dark:bg-red-950/20',
		label: 'Debt Account',
		formatBalance: (balance: number) => balance > 0 ? 'owed' : 'overpaid'
	},
};

export interface AccountSummaryCardProps {
	account: AccountSummary;
	onClick?: () => void;
	className?: string;
}

export function AccountSummaryCard({ account, onClick, className }: AccountSummaryCardProps) {
	const config = ACCOUNT_TYPE_CONFIG[account.type];
	const IconComponent = config.icon;
	
	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat('en-PH', {
			style: 'currency',
			currency: 'PHP',
			minimumFractionDigits: 2,
			maximumFractionDigits: 2,
		}).format(Math.abs(amount));
	};

	const getBalanceColor = (type: AccountType, balance: number) => {
		switch (type) {
			case 'REGULAR':
			case 'CASH':
			case 'SAVINGS':
				return balance >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400';
			case 'CREDIT':
				return balance >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400';
			case 'DEBT':
				return balance > 0 ? 'text-red-700 dark:text-red-400' : 'text-green-700 dark:text-green-400';
			default:
				return 'text-foreground';
		}
	};

	const getBalanceDescription = (type: AccountType, balance: number) => {
		switch (type) {
			case 'CREDIT':
				return balance >= 0 ? 'Available Credit' : 'Amount Owed';
			case 'DEBT':
				return balance > 0 ? 'Amount Owed' : 'Overpaid';
			default:
				return 'Current Balance';
		}
	};

	return (
		<Card 
			className={`transition-all duration-200 hover:shadow-md ${onClick ? 'cursor-pointer' : ''} ${className || ''}`}
			onClick={onClick}
		>
			<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
				<div className="flex items-center space-x-2">
					<div className={`p-2 rounded-lg ${config.bgColor}`}>
						<IconComponent className={`h-4 w-4 ${config.color}`} />
					</div>
					<div className="flex flex-col">
						<CardTitle className="text-sm font-medium leading-none">
							{account.name}
						</CardTitle>
						<Badge variant="outline" className="mt-1 text-xs w-fit">
							{config.label}
						</Badge>
					</div>
				</div>
			</CardHeader>
			
			<CardContent className="space-y-3">
				{/* Balance Display */}
				<div className="flex flex-col space-y-1">
					<div className="flex items-baseline justify-between">
						<span className={`text-xl font-bold ${getBalanceColor(account.type, account.currentBalance)}`}>
							{formatCurrency(account.currentBalance)}
						</span>
					</div>
					<p className="text-xs text-muted-foreground">
						{getBalanceDescription(account.type, account.currentBalance)}
					</p>
				</div>

				{/* Last Transaction Date */}
				{account.lastTransactionDate && (
					<div className="flex items-center space-x-1 text-xs text-muted-foreground">
						<Calendar className="h-3 w-3" />
						<span>
							Last activity {formatDistanceToNow(new Date(account.lastTransactionDate), { addSuffix: true })}
						</span>
					</div>
				)}

				{/* Net Worth Inclusion Indicator */}
				{!account.includeInNetWorth && (
					<Badge variant="secondary" className="text-xs">
						Excluded from Net Worth
					</Badge>
				)}
			</CardContent>
		</Card>
	);
}