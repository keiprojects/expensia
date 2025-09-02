'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import { 
	Eye, 
	EyeOff, 
	TrendingUp, 
	TrendingDown,
	DollarSign 
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { BalancePerspectiveConfig } from '@/types/financial';

const BALANCE_PERSPECTIVES: BalancePerspectiveConfig[] = [
	{
		type: 'netWorth',
		label: 'Net Worth',
		description: 'Total assets minus debts',
		includeAccountTypes: ['REGULAR', 'CASH', 'SAVINGS', 'CREDIT', 'DEBT'],
	},
	{
		type: 'liquidAssets',
		label: 'Liquid Assets',
		description: 'Available cash and equivalents',
		includeAccountTypes: ['REGULAR', 'CASH', 'SAVINGS'],
	},
	{
		type: 'debtFree',
		label: 'Debt Free',
		description: 'Assets without debt accounts',
		includeAccountTypes: ['REGULAR', 'CASH', 'SAVINGS'],
	},
];

export interface BalanceDisplayProps {
	balance: number;
	perspective: 'netWorth' | 'liquidAssets' | 'debtFree';
	isVisible: boolean;
	currency?: string;
	onToggleVisibility: () => void;
	onPerspectiveChange: (perspective: 'netWorth' | 'liquidAssets' | 'debtFree') => void;
}

export function BalanceDisplay({
	balance,
	perspective,
	isVisible,
	currency = 'PHP',
	onToggleVisibility,
	onPerspectiveChange,
}: BalanceDisplayProps) {
	const [isAnimating, setIsAnimating] = useState(false);
	const [previousBalance, setPreviousBalance] = useState(balance);
	
	const currentPerspectiveConfig = BALANCE_PERSPECTIVES.find(p => p.type === perspective);
	const isPositive = balance >= 0;
	
	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat('en-US', {
			style: 'currency',
			currency,
			minimumFractionDigits: 2,
			maximumFractionDigits: 2,
		}).format(amount);
	};

	// Detect balance changes and trigger animation
	useEffect(() => {
		if (balance !== previousBalance) {
			setIsAnimating(true);
			setPreviousBalance(balance);
			const timer = setTimeout(() => setIsAnimating(false), 2000);
			return () => clearTimeout(timer);
		}
	}, [balance, previousBalance]);

	return (
		<Card className="w-full">
			<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
				<div className="space-y-1">
					<CardTitle className="text-lg font-medium">
						{currentPerspectiveConfig?.label || 'Balance Summary'}
					</CardTitle>
					<CardDescription className="text-sm">
						{currentPerspectiveConfig?.description}
					</CardDescription>
				</div>
				
				<div className="flex items-center gap-2">
					{/* Balance Visibility Toggle */}
					<div className="flex items-center space-x-2 min-w-[44px] min-h-[44px]">
						<Button
							variant="ghost"
							size="sm"
							onClick={onToggleVisibility}
							className="h-9 w-9 p-0"
							title={isVisible ? 'Hide balance for privacy' : 'Show balance'}
						>
							{isVisible ? (
								<Eye className="h-4 w-4" />
							) : (
								<EyeOff className="h-4 w-4" />
							)}
						</Button>
					</div>

					{/* Balance Trend Indicator */}
					<div className="flex items-center">
						{isPositive ? (
							<TrendingUp className="h-5 w-5 text-green-600" />
						) : (
							<TrendingDown className="h-5 w-5 text-red-600" />
						)}
					</div>
				</div>
			</CardHeader>
			
			<CardContent className="space-y-4">
				{/* Main Balance Display */}
				<div className={`transition-all duration-300 ${isAnimating ? 'bg-yellow-100 dark:bg-yellow-900/20' : ''}`}>
					<div className="flex items-baseline gap-2">
						<span className={`text-3xl font-bold tracking-tight ${
							isPositive ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'
						}`}>
							{isVisible ? formatCurrency(balance) : '•••••••'}
						</span>
						{!isVisible && (
							<DollarSign className="h-6 w-6 text-muted-foreground" />
						)}
					</div>
				</div>

				{/* Balance Perspective Selector */}
				<div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
					<label className="text-sm font-medium">View:</label>
					<Select value={perspective} onValueChange={onPerspectiveChange}>
						<SelectTrigger className="w-full sm:w-48">
							<SelectValue placeholder="Select perspective" />
						</SelectTrigger>
						<SelectContent>
							{BALANCE_PERSPECTIVES.map((config) => (
								<SelectItem key={config.type} value={config.type}>
									<div className="flex flex-col">
										<span className="font-medium">{config.label}</span>
										<span className="text-xs text-muted-foreground">
											{config.description}
										</span>
									</div>
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>

				{/* Balance Status Badge */}
				<div className="flex justify-start">
					<Badge variant={isPositive ? 'default' : 'destructive'} className="text-xs">
						{perspective === 'netWorth' && (
							isPositive ? 'Positive Net Worth' : 'Negative Net Worth'
						)}
						{perspective === 'liquidAssets' && 'Available Funds'}
						{perspective === 'debtFree' && 'Asset Total'}
					</Badge>
				</div>
			</CardContent>
		</Card>
	);
}