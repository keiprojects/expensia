'use client';

import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import {
	Building,
	Wallet,
	PiggyBank,
	CreditCard,
	Receipt,
	AlertTriangle,
	History,
	DollarSign,
} from 'lucide-react';
import { AccountResponse, AccountType } from '@/types/financial';
import { useState } from 'react';

interface AccountDeactivationDialogProps {
	account: AccountResponse | null;
	isOpen: boolean;
	onClose: () => void;
	onConfirm: (accountId: string) => Promise<void>;
}

const ACCOUNT_TYPE_INFO = {
	REGULAR: {
		icon: Building,
		color: 'text-blue-600',
	},
	CASH: {
		icon: Wallet,
		color: 'text-green-600',
	},
	SAVINGS: {
		icon: PiggyBank,
		color: 'text-teal-600',
	},
	CREDIT: {
		icon: CreditCard,
		color: 'text-orange-600',
	},
	DEBT: {
		icon: Receipt,
		color: 'text-red-600',
	},
};

export function AccountDeactivationDialog({
	account,
	isOpen,
	onClose,
	onConfirm,
}: AccountDeactivationDialogProps) {
	const [isDeactivating, setIsDeactivating] = useState(false);

	if (!account) return null;

	const typeInfo =
		ACCOUNT_TYPE_INFO[account.type as AccountType] || ACCOUNT_TYPE_INFO.REGULAR;
	const IconComponent = typeInfo.icon;
	const balance = parseFloat(account.balance);
	const hasNonZeroBalance = Math.abs(balance) > 0.01; // Account for floating point precision
	const formattedBalance = new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: 'USD',
	}).format(balance);

	const handleConfirm = async () => {
		try {
			setIsDeactivating(true);
			await onConfirm(account.id);
			onClose();
		} catch (error) {
			console.error('Deactivation failed:', error);
			// Error handling is done in the parent component
		} finally {
			setIsDeactivating(false);
		}
	};

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className='sm:max-w-[500px]'>
				<DialogHeader>
					<DialogTitle className='flex items-center space-x-2'>
						<AlertTriangle className='h-5 w-5 text-orange-500' />
						<span>Deactivate Account</span>
					</DialogTitle>
					<DialogDescription>
						Are you sure you want to deactivate this account? This action will
						hide it from new transactions but preserve all history.
					</DialogDescription>
				</DialogHeader>

				{/* Account Details */}
				<Card className='p-4'>
					<div className='flex items-start space-x-3'>
						<div className='flex-shrink-0 w-10 h-10 rounded-lg bg-muted flex items-center justify-center'>
							<IconComponent className={`h-5 w-5 ${typeInfo.color}`} />
						</div>
						<div className='flex-1 min-w-0'>
							<h3 className='font-medium text-foreground truncate'>
								{account.name}
							</h3>
							<div className='flex items-center space-x-2 mt-1'>
								<Badge variant='outline' className='text-xs'>
									{account.type}
								</Badge>
								{account.description && (
									<span className='text-sm text-muted-foreground truncate'>
										{account.description}
									</span>
								)}
							</div>
							<div className='flex items-center justify-between mt-2'>
								<div className='flex items-center space-x-1 text-sm'>
									<DollarSign className='h-3 w-3' />
									<span className='font-medium'>Current Balance:</span>
								</div>
								<span
									className={`font-semibold ${
										balance >= 0 ? 'text-green-600' : 'text-red-600'
									}`}>
									{formattedBalance}
								</span>
							</div>
						</div>
					</div>
				</Card>

				{/* Warnings and Information */}
				<div className='space-y-3'>
					{hasNonZeroBalance && (
						<div className='p-3 rounded-md bg-orange-50 border border-orange-200'>
							<div className='flex items-start space-x-2'>
								<AlertTriangle className='h-4 w-4 text-orange-600 mt-0.5 flex-shrink-0' />
								<div className='text-sm'>
									<p className='font-medium text-orange-800'>
										Account has a balance of {formattedBalance}
									</p>
									<p className='text-orange-700 mt-1'>
										Consider transferring funds or settling the balance before
										deactivating this account.
									</p>
								</div>
							</div>
						</div>
					)}

					<div className='p-3 rounded-md bg-blue-50 border border-blue-200'>
						<div className='flex items-start space-x-2'>
							<History className='h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0' />
							<div className='text-sm'>
								<p className='font-medium text-blue-800'>
									Transaction history will be preserved
								</p>
								<p className='text-blue-700 mt-1'>
									All existing transactions will remain accessible for reports
									and analysis. You can reactivate this account later if needed.
								</p>
							</div>
						</div>
					</div>
				</div>

				{/* Effects of deactivation */}
				<div className='text-sm text-muted-foreground space-y-1'>
					<p className='font-medium'>
						What happens when you deactivate this account:
					</p>
					<ul className='ml-4 space-y-1 list-disc'>
						<li>Account will no longer appear in transaction dropdowns</li>
						<li>
							Account will show as &quot;(Inactive)&quot; in account lists
						</li>
						<li>Balance will be excluded from net worth calculations</li>
						<li>All historical data remains accessible</li>
						<li>Account can be reactivated at any time</li>
					</ul>
				</div>

				<DialogFooter className='flex-col sm:flex-row gap-2'>
					<Button
						variant='outline'
						onClick={onClose}
						className='w-full sm:w-auto'
						disabled={isDeactivating}>
						Cancel
					</Button>
					<Button
						variant='destructive'
						onClick={handleConfirm}
						className='w-full sm:w-auto'
						disabled={isDeactivating}>
						{isDeactivating ? 'Deactivating...' : 'Deactivate Account'}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
