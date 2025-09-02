'use client';

import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
	DropdownMenu, 
	DropdownMenuContent, 
	DropdownMenuItem, 
	DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { 
	Building, 
	Wallet, 
	PiggyBank, 
	CreditCard, 
	Receipt,
	MoreVertical,
	Edit,
	EyeOff,
	TrendingUp,
	Clock
} from 'lucide-react';
import { FinancialAccount, AccountType } from '@/types/financial';
import { formatDistanceToNow } from 'date-fns';

interface AccountCardProps {
	account: FinancialAccount;
	balance?: number;
	onEdit?: (account: FinancialAccount) => void;
	onDeactivate?: (account: FinancialAccount) => void;
	onViewTransactions?: (accountId: string) => void;
	className?: string;
}

const ACCOUNT_TYPE_INFO = {
	REGULAR: {
		icon: Building,
		color: 'text-blue-600',
		bgColor: 'bg-blue-50',
		borderColor: 'border-blue-200',
		badgeColor: 'bg-blue-100 text-blue-800',
	},
	CASH: {
		icon: Wallet,
		color: 'text-green-600',
		bgColor: 'bg-green-50',
		borderColor: 'border-green-200',
		badgeColor: 'bg-green-100 text-green-800',
	},
	SAVINGS: {
		icon: PiggyBank,
		color: 'text-teal-600',
		bgColor: 'bg-teal-50',
		borderColor: 'border-teal-200',
		badgeColor: 'bg-teal-100 text-teal-800',
	},
	CREDIT: {
		icon: CreditCard,
		color: 'text-orange-600',
		bgColor: 'bg-orange-50',
		borderColor: 'border-orange-200',
		badgeColor: 'bg-orange-100 text-orange-800',
	},
	DEBT: {
		icon: Receipt,
		color: 'text-red-600',
		bgColor: 'bg-red-50',
		borderColor: 'border-red-200',
		badgeColor: 'bg-red-100 text-red-800',
	},
};

export function AccountCard({ 
	account, 
	balance: balanceProp,
	onEdit, 
	onDeactivate, 
	onViewTransactions, 
	className 
}: AccountCardProps) {
	const typeInfo = ACCOUNT_TYPE_INFO[account.type as AccountType] || ACCOUNT_TYPE_INFO.REGULAR;
	const IconComponent = typeInfo.icon;
	
	const balance = balanceProp ?? parseFloat(account.initialBalance);
	const isNegative = balance < 0;
	const formattedBalance = new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: 'USD',
	}).format(Math.abs(balance));

	const truncatedName = account.name.length > 40 
		? `${account.name.substring(0, 37)}...` 
		: account.name;

	const truncatedDescription = account.description && account.description.length > 50
		? `${account.description.substring(0, 47)}...`
		: account.description;

	const lastUpdated = formatDistanceToNow(new Date(account.updatedAt), { addSuffix: true });

	const getBalanceColor = () => {
		if (account.type === 'CREDIT') {
			// For credit accounts: positive = good (available credit), negative = debt
			return isNegative ? 'text-red-600' : 'text-green-600';
		} else if (account.type === 'DEBT') {
			// For debt accounts: positive = debt owed, negative = overpayment
			return balance > 0 ? 'text-red-600' : 'text-green-600';
		} else {
			// For regular/cash/savings: positive = good, negative = overdrawn
			return isNegative ? 'text-red-600' : 'text-green-600';
		}
	};

	return (
		<Card 
			className={cn(
				'hover:shadow-md transition-shadow min-h-[44px]',
				!account.isActive && 'opacity-60 bg-muted/30',
				className
			)}
		>
			<CardContent className="p-4">
				<div className="flex items-start justify-between">
					{/* Left side - Account info */}
					<div className="flex items-start space-x-3 flex-1 min-w-0">
						{/* Icon */}
						<div className={cn(
							'flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center',
							typeInfo.bgColor,
							typeInfo.borderColor,
							'border'
						)}>
							<IconComponent className={cn('h-5 w-5', typeInfo.color)} />
						</div>

						{/* Account details */}
						<div className="flex-1 min-w-0">
							<div className="flex items-start justify-between">
								<div className="flex-1 min-w-0">
									<h3 className="text-sm font-medium text-foreground truncate">
										{truncatedName}
									</h3>
									{!account.isActive && (
										<Badge variant="secondary" className="text-xs mt-1">
											Inactive
										</Badge>
									)}
								</div>
								
								{/* Balance */}
								<div className="text-right ml-2 flex-shrink-0">
									<p className={cn('text-lg font-semibold', getBalanceColor())}>
										{isNegative && account.type !== 'DEBT' && '-'}
										{formattedBalance}
									</p>
								</div>
							</div>

							{/* Description */}
							{truncatedDescription && (
								<p className="text-sm text-muted-foreground mt-1 line-clamp-1">
									{truncatedDescription}
								</p>
							)}

							{/* Footer info */}
							<div className="flex items-center justify-between mt-2">
								<div className="flex items-center space-x-2">
									<Badge 
										variant="outline" 
										className={cn('text-xs', typeInfo.badgeColor)}
									>
										{account.type}
									</Badge>
									{account.includeInNetWorth && (
										<div className="flex items-center text-xs text-muted-foreground">
											<TrendingUp className="h-3 w-3 mr-1" />
											<span>Net Worth</span>
										</div>
									)}
								</div>
								
								<div className="flex items-center text-xs text-muted-foreground">
									<Clock className="h-3 w-3 mr-1" />
									<span>{lastUpdated}</span>
								</div>
							</div>
						</div>
					</div>

					{/* Actions menu */}
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button 
								variant="ghost" 
								size="icon"
								className="h-8 w-8 ml-2 flex-shrink-0"
							>
								<MoreVertical className="h-4 w-4" />
								<span className="sr-only">Account actions</span>
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end">
							{onEdit && (
								<DropdownMenuItem onClick={() => onEdit(account)}>
									<Edit className="h-4 w-4 mr-2" />
									Edit Account
								</DropdownMenuItem>
							)}
							{onViewTransactions && (
								<DropdownMenuItem onClick={() => onViewTransactions(account.id)}>
									<TrendingUp className="h-4 w-4 mr-2" />
									View Transactions
								</DropdownMenuItem>
							)}
							{onDeactivate && account.isActive && (
								<DropdownMenuItem 
									onClick={() => onDeactivate(account)}
									className="text-red-600 focus:text-red-600"
								>
									<EyeOff className="h-4 w-4 mr-2" />
									Deactivate Account
								</DropdownMenuItem>
							)}
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			</CardContent>
		</Card>
	);
}