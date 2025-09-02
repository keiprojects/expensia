'use client';

import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
	ArrowRight,
	ArrowDown,
	ArrowUp,
	ArrowLeftRight,
	DollarSign,
} from 'lucide-react';
import { RecentTransaction } from '@/types/financial';
import { formatDistanceToNow, format } from 'date-fns';
import Link from 'next/link';

const TRANSACTION_TYPE_CONFIG = {
	INCOME: {
		icon: ArrowDown,
		color: 'text-green-600',
		bgColor: 'bg-green-50 dark:bg-green-950/20',
		label: 'Income',
	},
	EXPENSE: {
		icon: ArrowUp,
		color: 'text-red-600',
		bgColor: 'bg-red-50 dark:bg-red-950/20',
		label: 'Expense',
	},
	TRANSFER: {
		icon: ArrowLeftRight,
		color: 'text-blue-600',
		bgColor: 'bg-blue-50 dark:bg-blue-950/20',
		label: 'Transfer',
	},
};

export interface ActivityFeedProps {
	transactions: RecentTransaction[];
	isLoading?: boolean;
	className?: string;
}

export function ActivityFeed({
	transactions,
	isLoading = false,
	className,
}: ActivityFeedProps) {
	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat('en-PH', {
			style: 'currency',
			currency: 'PHP',
			minimumFractionDigits: 2,
			maximumFractionDigits: 2,
		}).format(amount);
	};

	const getCategoryColor = (category: string | null) => {
		if (!category)
			return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';

		// Simple hash-based color assignment for consistency
		const colors = [
			'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-200',
			'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-200',
			'bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-200',
			'bg-purple-100 text-purple-800 dark:bg-purple-800 dark:text-purple-200',
			'bg-pink-100 text-pink-800 dark:bg-pink-800 dark:text-pink-200',
			'bg-indigo-100 text-indigo-800 dark:bg-indigo-800 dark:text-indigo-200',
		];

		const hash = category.split('').reduce((a, b) => {
			a = (a << 5) - a + b.charCodeAt(0);
			return a & a;
		}, 0);

		return colors[Math.abs(hash) % colors.length];
	};

	if (isLoading) {
		return (
			<Card className={className}>
				<CardHeader>
					<CardTitle className='text-lg'>Recent Activity</CardTitle>
					<CardDescription>Loading your latest transactions...</CardDescription>
				</CardHeader>
				<CardContent>
					<div className='space-y-4'>
						{Array.from({ length: 5 }).map((_, i) => (
							<div
								key={i}
								className='flex items-center space-x-4 animate-pulse'>
								<div className='w-8 h-8 bg-muted rounded-lg' />
								<div className='flex-1 space-y-2'>
									<div className='w-3/4 h-4 bg-muted rounded' />
									<div className='w-1/2 h-3 bg-muted rounded' />
								</div>
								<div className='w-20 h-4 bg-muted rounded' />
							</div>
						))}
					</div>
				</CardContent>
			</Card>
		);
	}

	if (transactions.length === 0) {
		return (
			<Card className={className}>
				<CardHeader>
					<CardTitle className='text-lg'>Recent Activity</CardTitle>
					<CardDescription>Your latest financial transactions</CardDescription>
				</CardHeader>
				<CardContent className='flex flex-col items-center justify-center py-8'>
					<DollarSign className='h-12 w-12 text-muted-foreground mb-4' />
					<h3 className='text-lg font-medium mb-2'>No transactions yet</h3>
					<p className='text-muted-foreground mb-4 text-center'>
						Add your first transaction to start tracking your financial activity
					</p>
					<Button asChild>
						<Link href='/dashboard/transactions/new'>
							Add Your First Transaction
						</Link>
					</Button>
				</CardContent>
			</Card>
		);
	}

	return (
		<Card className={className}>
			<CardHeader className='flex flex-row items-center justify-between space-y-0'>
				<div>
					<CardTitle className='text-lg'>Recent Activity</CardTitle>
					<CardDescription>
						Your latest {transactions.length} transaction
						{transactions.length !== 1 ? 's' : ''}
					</CardDescription>
				</div>
				<Button
					asChild
					variant='outline'
					size='sm'
					className='min-w-[44px] min-h-[44px]'>
					<Link href='/dashboard/transactions'>
						View All
						<ArrowRight className='ml-2 h-4 w-4' />
					</Link>
				</Button>
			</CardHeader>

			<CardContent className='space-y-0'>
				<div className='space-y-0 divide-y divide-border'>
					{transactions.map((transaction, index) => {
						void index; // Acknowledged unused parameter
						const config = TRANSACTION_TYPE_CONFIG[transaction.type];
						const IconComponent = config.icon;

						return (
							<div
								key={transaction.id}
								className='flex items-center space-x-4 py-4 first:pt-0 last:pb-0 hover:bg-muted/50 -mx-6 px-6 rounded-lg transition-colors'>
								{/* Transaction Type Icon */}
								<div
									className={`p-2 rounded-lg ${config.bgColor} flex-shrink-0`}>
									<IconComponent className={`h-4 w-4 ${config.color}`} />
								</div>

								{/* Transaction Details */}
								<div className='flex-1 min-w-0 space-y-1'>
									<div className='flex items-start justify-between'>
										<p className='text-sm font-medium truncate pr-2'>
											{transaction.description}
										</p>
										<span
											className={`text-sm font-semibold whitespace-nowrap ${
												transaction.type === 'INCOME'
													? 'text-green-600'
													: transaction.type === 'EXPENSE'
													? 'text-red-600'
													: 'text-blue-600'
											}`}>
											{transaction.type === 'INCOME' && '+'}
											{transaction.type === 'EXPENSE' && '-'}
											{formatCurrency(transaction.amount)}
										</span>
									</div>

									<div className='flex items-center space-x-2 text-xs text-muted-foreground'>
										<span>{transaction.accountName}</span>
										<span>•</span>
										<span title={format(new Date(transaction.date), 'PPP p')}>
											{formatDistanceToNow(new Date(transaction.date), {
												addSuffix: true,
											})}
										</span>
									</div>

									{/* Category Badge */}
									{transaction.category && (
										<Badge
											variant='secondary'
											className={`text-xs w-fit ${getCategoryColor(
												transaction.category,
											)}`}>
											{transaction.category}
										</Badge>
									)}
								</div>
							</div>
						);
					})}
				</div>
			</CardContent>
		</Card>
	);
}
