'use client';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { updateAccountSchema } from '@/lib/validation';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { ZodError } from 'zod';
import { 
	Building, 
	Wallet, 
	PiggyBank, 
	CreditCard, 
	Receipt,
	InfoIcon,
	Lock,
	Calendar
} from 'lucide-react';
import { AccountResponse, AccountType } from '@/types/financial';
import { formatDistanceToNow } from 'date-fns';

interface AccountEditFormProps {
	accountId: string;
	onSuccess?: (account: AccountResponse) => void;
	onCancel?: () => void;
	className?: string;
}

const ACCOUNT_TYPE_INFO = {
	REGULAR: {
		icon: Building,
		color: 'text-blue-600',
		bgColor: 'bg-blue-50',
		borderColor: 'border-blue-200',
		description: 'Checking, business, or other general accounts',
	},
	CASH: {
		icon: Wallet,
		color: 'text-green-600',
		bgColor: 'bg-green-50',
		borderColor: 'border-green-200',
		description: 'Physical cash and cash equivalents',
	},
	SAVINGS: {
		icon: PiggyBank,
		color: 'text-teal-600',
		bgColor: 'bg-teal-50',
		borderColor: 'border-teal-200',
		description: 'Emergency funds, goals, and savings accounts',
	},
	CREDIT: {
		icon: CreditCard,
		color: 'text-orange-600',
		bgColor: 'bg-orange-50',
		borderColor: 'border-orange-200',
		description: 'Credit cards and lines of credit',
	},
	DEBT: {
		icon: Receipt,
		color: 'text-red-600',
		bgColor: 'bg-red-50',
		borderColor: 'border-red-200',
		description: 'Loans, mortgages, and other debts',
	},
};

export function AccountEditForm({ accountId, onSuccess, onCancel, className }: AccountEditFormProps) {
	const [account, setAccount] = useState<AccountResponse | null>(null);
	const [formData, setFormData] = useState({
		name: '',
		description: '',
		includeInNetWorth: true,
	});
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [isLoading, setIsLoading] = useState(false);
	const [isLoadingAccount, setIsLoadingAccount] = useState(true);

	useEffect(() => {
		const fetchAccount = async () => {
			try {
				setIsLoadingAccount(true);
				const response = await fetch(`/api/accounts/${accountId}`);
				
				if (!response.ok) {
					throw new Error('Failed to fetch account details');
				}

				const result = await response.json();
				setAccount(result.account);
				setFormData({
					name: result.account.name,
					description: result.account.description || '',
					includeInNetWorth: result.account.includeInNetWorth,
				});
			} catch (err) {
				console.error('Failed to fetch account:', err);
				toast.error('Failed to load account details. Please try again.');
			} finally {
				setIsLoadingAccount(false);
			}
		};

		if (accountId) {
			fetchAccount();
		}
	}, [accountId]);

	const handleChange = (field: string, value: string | boolean) => {
		setFormData((prev) => ({ ...prev, [field]: value }));
		// Clear field error when user starts typing
		if (errors[field]) {
			setErrors((prev) => ({ ...prev, [field]: '' }));
		}
	};

	const getCharacterCount = (text: string, max: number) => {
		const count = text.length;
		const color = count > max * 0.8 ? 'text-orange-500' : count > max * 0.9 ? 'text-red-500' : 'text-muted-foreground';
		return { count, max, color };
	};

	const nameCount = getCharacterCount(formData.name, 100);
	const descriptionCount = getCharacterCount(formData.description, 500);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsLoading(true);
		setErrors({});

		try {
			const validatedData = updateAccountSchema.parse(formData);

			const response = await fetch(`/api/accounts/${accountId}`, {
				method: 'PATCH',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify(validatedData),
			});

			const result = await response.json();

			if (!response.ok) {
				if (result.details) {
					const fieldErrors: Record<string, string> = {};
					result.details.forEach((detail: { field: string; message: string }) => {
						fieldErrors[detail.field] = detail.message;
					});
					setErrors(fieldErrors);
				} else {
					toast.error(result.message || 'Failed to update account. Please try again.');
				}
				return;
			}

			toast.success(result.message || `Account '${validatedData.name}' updated successfully`);
			onSuccess?.(result.account);
		} catch (error) {
			if (error instanceof ZodError) {
				const fieldErrors: Record<string, string> = {};
				error.issues.forEach((err) => {
					if (err.path && err.path.length > 0) {
						fieldErrors[String(err.path[0])] = err.message;
					}
				});
				setErrors(fieldErrors);
			} else {
				console.error('Account update error:', error);
				toast.error('Something went wrong. Please try again.');
			}
		} finally {
			setIsLoading(false);
		}
	};

	if (isLoadingAccount) {
		return (
			<Card className={cn('w-full max-w-2xl mx-auto', className)}>
				<CardContent className="p-6">
					<div className="flex items-center justify-center">
						<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
						<span className="ml-2 text-muted-foreground">Loading account details...</span>
					</div>
				</CardContent>
			</Card>
		);
	}

	if (!account) {
		return (
			<Card className={cn('w-full max-w-2xl mx-auto', className)}>
				<CardContent className="p-6">
					<div className="text-center text-red-600">
						Failed to load account details. Please try again.
					</div>
				</CardContent>
			</Card>
		);
	}

	const typeInfo = ACCOUNT_TYPE_INFO[account.type as AccountType] || ACCOUNT_TYPE_INFO.REGULAR;
	const IconComponent = typeInfo.icon;
	const balance = parseFloat(account.balance);
	const formattedBalance = new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: 'USD',
	}).format(balance);
	const createdDate = new Date(account.createdAt);
	const formattedCreatedDate = createdDate.toLocaleDateString();
	const timeAgo = formatDistanceToNow(createdDate, { addSuffix: true });

	return (
		<Card className={cn('w-full max-w-2xl mx-auto', className)}>
			<CardHeader>
				<CardTitle className="text-2xl">Edit Account</CardTitle>
				<CardDescription>
					Modify account details. Some fields cannot be changed after account creation.
				</CardDescription>
			</CardHeader>
			<CardContent>
				<form onSubmit={handleSubmit} className="space-y-6">
					{/* Account Type Display (Read-only) */}
					<div className="space-y-2">
						<Label className="text-sm font-medium">Account Type</Label>
						<div className={cn(
							'p-3 rounded-md border flex items-center space-x-3',
							typeInfo.bgColor,
							typeInfo.borderColor
						)}>
							<IconComponent className={cn('h-5 w-5', typeInfo.color)} />
							<div className="flex-1">
								<div className="flex items-center space-x-2">
									<span className="font-medium">{account.type}</span>
									<Badge variant="outline" className="text-xs">
										Cannot be changed
									</Badge>
								</div>
								<p className="text-sm text-muted-foreground mt-1">
									{typeInfo.description}
								</p>
							</div>
							<Lock className="h-4 w-4 text-muted-foreground" />
						</div>
					</div>

					{/* Current Balance Display (Read-only) */}
					<div className="space-y-2">
						<Label className="text-sm font-medium">Current Balance</Label>
						<div className="p-3 rounded-md border bg-muted/20 flex items-center justify-between">
							<div>
								<p className="text-lg font-semibold">{formattedBalance}</p>
								<p className="text-sm text-muted-foreground">
									Calculated from initial balance plus transactions
								</p>
							</div>
							<Lock className="h-4 w-4 text-muted-foreground" />
						</div>
					</div>

					{/* Initial Balance Display (Read-only) */}
					<div className="space-y-2">
						<Label className="text-sm font-medium">Initial Balance</Label>
						<div className="p-3 rounded-md border bg-muted/20 flex items-center justify-between">
							<div>
								<p className="font-medium">
									{new Intl.NumberFormat('en-US', {
										style: 'currency',
										currency: 'USD',
									}).format(parseFloat(account.initialBalance))}
								</p>
								<div className="flex items-center text-sm text-muted-foreground mt-1">
									<Calendar className="h-3 w-3 mr-1" />
									<span>Set on {formattedCreatedDate} ({timeAgo})</span>
								</div>
							</div>
							<Lock className="h-4 w-4 text-muted-foreground" />
						</div>
						<p className="text-xs text-muted-foreground">
							The initial balance cannot be modified. Create transactions to adjust the current balance.
						</p>
					</div>

					{/* Account Name */}
					<div className="space-y-2">
						<Label htmlFor="name" className="text-sm font-medium">
							Account Name *
						</Label>
						<Input
							id="name"
							type="text"
							placeholder="e.g., Chase Checking, Emergency Fund"
							value={formData.name}
							onChange={(e) => handleChange('name', e.target.value)}
							className={cn(
								'min-h-[44px]',
								errors.name && 'border-red-500'
							)}
							required
						/>
						<div className="flex justify-between">
							{errors.name && (
								<p className="text-sm text-red-500">{errors.name}</p>
							)}
							<p className={cn('text-xs ml-auto', nameCount.color)}>
								{nameCount.count}/{nameCount.max}
							</p>
						</div>
					</div>

					{/* Description */}
					<div className="space-y-2">
						<Label htmlFor="description" className="text-sm font-medium">
							Description
						</Label>
						<Textarea
							id="description"
							placeholder="e.g., Emergency fund, Business checking, Chase Sapphire card"
							value={formData.description}
							onChange={(e) => handleChange('description', e.target.value)}
							className={cn(
								'min-h-[80px]',
								errors.description && 'border-red-500'
							)}
							maxLength={500}
						/>
						<div className="flex justify-between">
							{errors.description && (
								<p className="text-sm text-red-500">{errors.description}</p>
							)}
							<p className={cn('text-xs ml-auto', descriptionCount.color)}>
								{descriptionCount.count}/{descriptionCount.max}
							</p>
						</div>
					</div>

					{/* Include in Net Worth */}
					<div className="flex items-center space-x-2">
						<Checkbox
							id="includeInNetWorth"
							checked={formData.includeInNetWorth}
							onCheckedChange={(checked) => handleChange('includeInNetWorth', checked as boolean)}
							className="min-w-[20px] min-h-[20px]"
						/>
						<Label
							htmlFor="includeInNetWorth"
							className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
						>
							Include in Net Worth calculations
						</Label>
						<InfoIcon className="h-4 w-4 text-muted-foreground" />
					</div>
					<p className="text-xs text-muted-foreground ml-6">
						Uncheck if this account shouldn&apos;t be included in your total net worth calculations
					</p>

					{/* Form Actions */}
					<div className="flex flex-col sm:flex-row gap-3 pt-4">
						<Button
							type="submit"
							disabled={isLoading}
							className="min-h-[44px] flex-1 sm:flex-none sm:min-w-[120px]"
						>
							{isLoading ? 'Saving...' : 'Save Changes'}
						</Button>
						{onCancel && (
							<Button
								type="button"
								variant="outline"
								onClick={onCancel}
								className="min-h-[44px] flex-1 sm:flex-none sm:min-w-[120px]"
							>
								Cancel
							</Button>
						)}
					</div>
				</form>
			</CardContent>
		</Card>
	);
}