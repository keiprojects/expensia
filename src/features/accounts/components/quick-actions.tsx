'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
	Plus,
	PiggyBank,
	ArrowLeftRight,
	BarChart3
} from 'lucide-react';
import Link from 'next/link';

export interface QuickActionsProps {
	hasAccounts: boolean;
	hasMultipleAccounts: boolean;
	className?: string;
}

export function QuickActions({ hasAccounts, hasMultipleAccounts, className }: QuickActionsProps) {
	const actions = [
		{
			title: 'Add Transaction',
			description: 'Record income or expense',
			icon: Plus,
			href: '/dashboard/transactions/new',
			enabled: hasAccounts,
			variant: 'default' as const,
			disabledReason: 'Create an account first',
		},
		{
			title: 'Create Account',
			description: 'Set up a new financial account',
			icon: PiggyBank,
			href: '/dashboard/accounts/new',
			enabled: true,
			variant: 'outline' as const,
		},
		{
			title: 'Transfer Money',
			description: 'Move funds between accounts',
			icon: ArrowLeftRight,
			href: '/dashboard/transfers/new',
			enabled: hasMultipleAccounts,
			variant: 'outline' as const,
			disabledReason: 'Create multiple accounts first',
		},
		{
			title: 'View Reports',
			description: 'See insights and analytics',
			icon: BarChart3,
			href: '/dashboard/reports',
			enabled: hasAccounts,
			variant: 'outline' as const,
			disabledReason: 'Add transactions first',
		},
	];

	return (
		<Card className={className}>
			<CardHeader>
				<CardTitle className="text-lg">Quick Actions</CardTitle>
				<CardDescription>
					Shortcuts to common financial tasks
				</CardDescription>
			</CardHeader>
			
			<CardContent className="space-y-3">
				<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
					{actions.map((action) => {
						const IconComponent = action.icon;
						
						if (action.enabled) {
							return (
								<Button
									key={action.title}
									asChild
									variant={action.variant}
									className="min-h-[44px] h-auto flex-col gap-2 p-4 text-left"
								>
									<Link href={action.href}>
										<IconComponent className="h-5 w-5" />
										<div className="text-center">
											<div className="font-semibold text-sm">{action.title}</div>
											<div className="text-xs opacity-70 font-normal">
												{action.description}
											</div>
										</div>
									</Link>
								</Button>
							);
						} else {
							return (
								<div key={action.title} className="relative">
									<Button
										disabled
										variant={action.variant}
										className="min-h-[44px] h-auto flex-col gap-2 p-4 text-left w-full cursor-not-allowed opacity-60"
										title={action.disabledReason}
									>
										<IconComponent className="h-5 w-5" />
										<div className="text-center">
											<div className="font-semibold text-sm">{action.title}</div>
											<div className="text-xs opacity-70 font-normal">
												{action.description}
											</div>
										</div>
									</Button>
									{action.disabledReason && (
										<div className="absolute -top-2 -right-2 bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded-full whitespace-nowrap dark:bg-orange-900/20 dark:text-orange-400">
											{action.disabledReason}
										</div>
									)}
								</div>
							);
						}
					})}
				</div>

				{/* Mobile Drawer Alternative - for future enhancement with Vaul */}
				<div className="sm:hidden mt-4">
					<p className="text-xs text-muted-foreground text-center">
						Tap any action to get started with your financial tracking
					</p>
				</div>
			</CardContent>
		</Card>
	);
}