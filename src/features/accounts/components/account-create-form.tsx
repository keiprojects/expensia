'use client';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import { createAccountSchema } from '@/lib/validation';

import { useState } from 'react';
import { toast } from 'sonner';
import { ZodError } from 'zod';
import {
	Building,
	Wallet,
	PiggyBank,
	CreditCard,
	Receipt,
	InfoIcon,
} from 'lucide-react';
import { AccountType, AccountResponse } from '@/types/financial';

interface AccountCreateFormProps {
	onSuccess?: (account: AccountResponse) => void;
	onCancel?: () => void;
	className?: string;
}

// Account type visual indicators (from story AC2)
const ACCOUNT_TYPE_INFO = {
	REGULAR: {
		icon: Building,
		color: 'text-blue-600',
		bgColor: 'bg-blue-50',
		borderColor: 'border-blue-200',
		description: 'Checking, business, or other general accounts',
		displayName: 'Regular',
	},
	CASH: {
		icon: Wallet,
		color: 'text-green-600',
		bgColor: 'bg-green-50',
		borderColor: 'border-green-200',
		description: 'Physical cash and cash equivalents',
		displayName: 'Cash',
	},
	SAVINGS: {
		icon: PiggyBank,
		color: 'text-teal-600',
		bgColor: 'bg-teal-50',
		borderColor: 'border-teal-200',
		description: 'Emergency funds, goals, and savings accounts',
		displayName: 'Savings',
	},
	CREDIT: {
		icon: CreditCard,
		color: 'text-orange-600',
		bgColor: 'bg-orange-50',
		borderColor: 'border-orange-200',
		description: 'Credit cards and lines of credit',
		displayName: 'Credit',
	},
	DEBT: {
		icon: Receipt,
		color: 'text-red-600',
		bgColor: 'bg-red-50',
		borderColor: 'border-red-200',
		description: 'Loans, mortgages, and other debts',
		displayName: 'Debt',
	},
};

export function AccountCreateForm({
	onSuccess,
	onCancel,
	className,
}: AccountCreateFormProps) {
	const [formData, setFormData] = useState({
		name: '',
		type: '' as AccountType,
		initialBalance: '',
		description: '',
		includeInNetWorth: true,
	});
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [isLoading, setIsLoading] = useState(false);

	const handleChange = (field: string, value: string | boolean) => {
		setFormData((prev) => ({ ...prev, [field]: value }));
		// Clear field error when user starts typing
		if (errors[field]) {
			setErrors((prev) => ({ ...prev, [field]: '' }));
		}
	};

	const getCharacterCount = (text: string, max: number) => {
		const count = text.length;
		const color =
			count > max * 0.8
				? 'text-orange-500'
				: count > max * 0.9
				? 'text-red-500'
				: 'text-muted-foreground';
		return { count, max, color };
	};

	const selectedTypeInfo = formData.type
		? ACCOUNT_TYPE_INFO[formData.type]
		: null;
	const nameCount = getCharacterCount(formData.name, 100);
	const descriptionCount = getCharacterCount(formData.description, 500);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsLoading(true);
		setErrors({});

		try {
			// Convert balance to number and validate
			const validatedData = createAccountSchema.parse({
				...formData,
				initialBalance: formData.initialBalance
					? parseFloat(formData.initialBalance)
					: 0,
			});

			// Create account via API
			const response = await fetch('/api/accounts', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify(validatedData),
			});

			const result = await response.json();

			if (!response.ok) {
				if (result.details) {
					// Handle field-specific validation errors
					const fieldErrors: Record<string, string> = {};
					result.details.forEach(
						(detail: { field: string; message: string }) => {
							fieldErrors[detail.field] = detail.message;
						},
					);
					setErrors(fieldErrors);
				} else {
					toast.error(
						result.message || 'Failed to create account. Please try again.',
					);
				}
				return;
			}

			toast.success(
				result.message ||
					`Account '${validatedData.name}' created successfully`,
			);
			onSuccess?.(result.account);
		} catch (error) {
			if (error instanceof ZodError) {
				// Handle client-side validation errors
				const fieldErrors: Record<string, string> = {};
				error.issues.forEach((err) => {
					if (err.path && err.path.length > 0) {
						fieldErrors[String(err.path[0])] = err.message;
					}
				});
				setErrors(fieldErrors);
			} else {
				console.error('Account creation error:', error);
				toast.error('Something went wrong. Please try again.');
			}
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<Card className={cn('w-full max-w-2xl mx-auto', className)}>
			<CardHeader>
				<CardTitle className='text-2xl'>Create New Account</CardTitle>
				<CardDescription>
					Add a new financial account to track your money. All fields marked
					with * are required.
				</CardDescription>
			</CardHeader>
			<CardContent>
				<form onSubmit={handleSubmit} className='space-y-6'>
					{/* Account Name */}
					<div className='space-y-2'>
						<Label htmlFor='name' className='text-sm font-medium'>
							Account Name *
						</Label>
						<Input
							id='name'
							type='text'
							placeholder='e.g., Chase Checking, Emergency Fund'
							value={formData.name}
							onChange={(e) => handleChange('name', e.target.value)}
							className={cn(
								'min-h-[44px]', // Mobile touch target
								errors.name && 'border-red-500',
							)}
							required
						/>
						<div className='flex justify-between'>
							{errors.name && (
								<p className='text-sm text-red-500'>{errors.name}</p>
							)}
							<p className={cn('text-xs ml-auto', nameCount.color)}>
								{nameCount.count}/{nameCount.max}
							</p>
						</div>
					</div>

					{/* Account Type */}
					<div className='space-y-2'>
						<Label htmlFor='type' className='text-sm font-medium'>
							Account Type *
						</Label>
						<Select
							value={formData.type}
							onValueChange={(value: AccountType) =>
								handleChange('type', value)
							}>
							<SelectTrigger
								className={cn(
									'min-h-[44px]', // Mobile touch target
									errors.type && 'border-red-500',
								)}>
								<SelectValue placeholder='Choose the type that best matches your account' />
							</SelectTrigger>
							<SelectContent>
								{Object.entries(ACCOUNT_TYPE_INFO).map(([type, info]) => {
									const IconComponent = info.icon;
									return (
										<SelectItem key={type} value={type}>
											<div className='flex items-center space-x-2'>
												<IconComponent className={cn('h-4 w-4', info.color)} />
												<span className='font-medium'>{info.displayName}</span>
											</div>
										</SelectItem>
									);
								})}
							</SelectContent>
						</Select>
						{selectedTypeInfo && (
							<div
								className={cn(
									'p-3 rounded-md border text-sm',
									selectedTypeInfo.bgColor,
									selectedTypeInfo.borderColor,
								)}>
								<div className='flex items-start space-x-2'>
									<InfoIcon className='h-4 w-4 mt-0.5 text-muted-foreground' />
									<p className='text-muted-foreground'>
										{selectedTypeInfo.description}
									</p>
								</div>
							</div>
						)}
						{errors.type && (
							<p className='text-sm text-red-500'>{errors.type}</p>
						)}
					</div>

					{/* Initial Balance */}
					<div className='space-y-2'>
						<Label htmlFor='initialBalance' className='text-sm font-medium'>
							Initial Balance *
						</Label>
						<div className='relative'>
							<span className='absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground'>
								$
							</span>
							<Input
								id='initialBalance'
								type='number'
								step='0.01'
								placeholder='0.00'
								value={formData.initialBalance}
								onChange={(e) => handleChange('initialBalance', e.target.value)}
								className={cn(
									'pl-8 min-h-[44px]', // Mobile touch target + padding for $
									errors.initialBalance && 'border-red-500',
								)}
								required
							/>
						</div>
						<p className='text-xs text-muted-foreground'>
							Enter the current balance of this account. Can be negative for
							credit cards and loans.
						</p>
						{errors.initialBalance && (
							<p className='text-sm text-red-500'>{errors.initialBalance}</p>
						)}
					</div>

					{/* Description */}
					<div className='space-y-2'>
						<Label htmlFor='description' className='text-sm font-medium'>
							Description
						</Label>
						<Textarea
							id='description'
							placeholder='e.g., Emergency fund, Business checking, Chase Sapphire card'
							value={formData.description}
							onChange={(e) => handleChange('description', e.target.value)}
							className={cn(
								'min-h-[80px]',
								errors.description && 'border-red-500',
							)}
							maxLength={500}
						/>
						<div className='flex justify-between'>
							{errors.description && (
								<p className='text-sm text-red-500'>{errors.description}</p>
							)}
							<p className={cn('text-xs ml-auto', descriptionCount.color)}>
								{descriptionCount.count}/{descriptionCount.max}
							</p>
						</div>
					</div>

					{/* Include in Net Worth */}
					<div className='flex items-center space-x-2'>
						<Checkbox
							id='includeInNetWorth'
							checked={formData.includeInNetWorth}
							onCheckedChange={(checked) =>
								handleChange('includeInNetWorth', checked as boolean)
							}
							className='min-w-[20px] min-h-[20px]' // Mobile touch target
						/>
						<Label
							htmlFor='includeInNetWorth'
							className='text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer'>
							Include in Net Worth calculations
						</Label>
						<InfoIcon className='h-4 w-4 text-muted-foreground' />
					</div>
					<p className='text-xs text-muted-foreground ml-6'>
						Uncheck if this account shouldn&apos;t be included in your total net
						worth calculations
					</p>

					{/* Form Actions */}
					<div className='flex flex-col sm:flex-row gap-3 pt-4'>
						<Button
							type='submit'
							disabled={isLoading}
							className='min-h-[44px] flex-1 sm:flex-none sm:min-w-[120px]'>
							{isLoading ? 'Creating...' : 'Create Account'}
						</Button>
						{onCancel && (
							<Button
								type='button'
								variant='outline'
								onClick={onCancel}
								className='min-h-[44px] flex-1 sm:flex-none sm:min-w-[120px]'>
								Cancel
							</Button>
						)}
					</div>
				</form>
			</CardContent>
		</Card>
	);
}
