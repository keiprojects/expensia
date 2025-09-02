'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
	Wallet,
	PiggyBank,
	TrendingUp,
	Plus,
	ArrowRight,
	CheckCircle
} from 'lucide-react';
import Link from 'next/link';

const SETUP_STEPS = [
	{
		step: 1,
		title: 'Create Your First Account',
		description: 'Start by adding a checking, savings, or cash account',
		icon: Wallet,
		color: 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400',
		completed: false,
	},
	{
		step: 2,
		title: 'Add Transactions',
		description: 'Record your income and expenses to track your money',
		icon: Plus,
		color: 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400',
		completed: false,
	},
	{
		step: 3,
		title: 'View Insights',
		description: 'See your financial summary and make informed decisions',
		icon: TrendingUp,
		color: 'bg-purple-100 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400',
		completed: false,
	},
];

export interface EmptyDashboardProps {
	userName?: string;
}

export function EmptyDashboard({ userName }: EmptyDashboardProps) {
	return (
		<div className="space-y-8">
			{/* Welcome Section */}
			<Card>
				<CardContent className="flex flex-col items-center justify-center py-12 px-6 text-center space-y-6">
					<div className="relative">
						<PiggyBank className="h-16 w-16 text-primary" />
						<div className="absolute -top-1 -right-1 bg-green-500 rounded-full p-1">
							<Plus className="h-4 w-4 text-white" />
						</div>
					</div>
					
					<div className="space-y-2">
						<h1 className="text-2xl font-bold">
							Welcome to Expensia{userName ? `, ${userName}` : ''}!
						</h1>
						<p className="text-lg text-muted-foreground max-w-md">
							Take control of your finances with a comprehensive dashboard that tracks all your accounts in one place.
						</p>
					</div>

					<div className="flex flex-col sm:flex-row gap-3">
						<Button asChild size="lg" className="min-w-[44px] min-h-[44px]">
							<Link href="/dashboard/accounts/new">
								<Wallet className="mr-2 h-5 w-5" />
								Create Your First Account
							</Link>
						</Button>
						<Button asChild variant="outline" size="lg" className="min-w-[44px] min-h-[44px]">
							<Link href="/help/getting-started">
								<ArrowRight className="mr-2 h-5 w-5" />
								View Getting Started Guide
							</Link>
						</Button>
					</div>
				</CardContent>
			</Card>

			{/* Preview Section */}
			<Card>
				<CardContent className="py-8">
					<div className="text-center space-y-4 mb-8">
						<h2 className="text-xl font-semibold">Here&apos;s what your dashboard will look like:</h2>
						<p className="text-muted-foreground">
							Once you add accounts and transactions, you&apos;ll see a comprehensive financial overview
						</p>
					</div>

					<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 opacity-60">
						{/* Mock Balance Summary */}
						<Card className="border-dashed">
							<CardContent className="p-4 text-center space-y-2">
								<TrendingUp className="h-8 w-8 text-green-600 mx-auto" />
								<div className="text-2xl font-bold text-green-600">₱12,450.00</div>
								<p className="text-sm text-muted-foreground">Total Net Worth</p>
							</CardContent>
						</Card>

						{/* Mock Account Summary */}
						<Card className="border-dashed">
							<CardContent className="p-4 space-y-2">
								<div className="flex items-center space-x-2">
									<Wallet className="h-6 w-6 text-blue-600" />
									<div>
										<p className="font-medium">Main Checking</p>
										<p className="text-sm text-muted-foreground">₱3,250.00</p>
									</div>
								</div>
							</CardContent>
						</Card>

						{/* Mock Activity */}
						<Card className="border-dashed">
							<CardContent className="p-4 space-y-2">
								<div className="flex justify-between items-center">
									<div>
										<p className="font-medium">Grocery Store</p>
										<p className="text-xs text-muted-foreground">2 hours ago</p>
									</div>
									<p className="text-red-600 font-semibold">-₱45.20</p>
								</div>
							</CardContent>
						</Card>
					</div>
				</CardContent>
			</Card>

			{/* Setup Progress */}
			<Card>
				<CardContent className="py-6">
					<div className="space-y-6">
						<div className="text-center space-y-2">
							<h2 className="text-xl font-semibold">Get Started in 3 Easy Steps</h2>
							<p className="text-muted-foreground">
								Follow this simple setup process to make the most of your financial dashboard
							</p>
						</div>

						<div className="space-y-4">
							{SETUP_STEPS.map((step, index) => {
								const IconComponent = step.icon;
								const isLast = index === SETUP_STEPS.length - 1;
								
								return (
									<div key={step.step} className="relative">
										<div className="flex items-center space-x-4">
											<div className={`p-3 rounded-full ${step.color} flex-shrink-0`}>
												{step.completed ? (
													<CheckCircle className="h-6 w-6" />
												) : (
													<IconComponent className="h-6 w-6" />
												)}
											</div>
											
											<div className="flex-1 min-w-0">
												<div className="flex items-center space-x-2">
													<Badge variant="outline" className="text-xs">
														Step {step.step}
													</Badge>
													<h3 className="font-semibold">{step.title}</h3>
												</div>
												<p className="text-sm text-muted-foreground mt-1">
													{step.description}
												</p>
											</div>

											{step.step === 1 && (
												<Button asChild variant="outline" size="sm" className="min-w-[44px] min-h-[44px]">
													<Link href="/dashboard/accounts/new">
														Get Started
														<ArrowRight className="ml-2 h-4 w-4" />
													</Link>
												</Button>
											)}
										</div>
										
										{!isLast && (
											<div className="ml-6 mt-2 h-6 w-px bg-border" />
										)}
									</div>
								);
							})}
						</div>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}