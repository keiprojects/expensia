'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { 
	AccountsList,
	AccountCreateForm,
	AccountEditForm,
	AccountDeactivationDialog,
	AccountsOverview
} from '@/features/accounts';
import { Button } from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { AccountResponse } from '@/types/financial';
import { Plus, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

export default function AccountsPage() {
	const searchParams = useSearchParams();
	const [activeTab, setActiveTab] = useState('list');
	const [showInactive, setShowInactive] = useState(false);
	const [selectedAccountForEdit, setSelectedAccountForEdit] =
		useState<AccountResponse | null>(null);
	const [selectedAccountForDeactivation, setSelectedAccountForDeactivation] =
		useState<AccountResponse | null>(null);
	const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
	const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
	const [refreshTrigger, setRefreshTrigger] = useState(0);

	// Handle URL parameters for tab switching
	useEffect(() => {
		const tab = searchParams.get('tab');
		if (tab === 'create') {
			setActiveTab('create');
		}
	}, [searchParams]);

	const handleCreateAccount = () => {
		setIsCreateDialogOpen(true);
	};

	const handleCreateSuccess = (account: AccountResponse) => {
		setIsCreateDialogOpen(false);
		setRefreshTrigger((prev) => prev + 1);
		toast.success(`Account '${account.name}' created successfully!`);
	};

	const handleEditAccount = (account: AccountResponse) => {
		setSelectedAccountForEdit(account);
		setIsEditDialogOpen(true);
	};

	const handleEditSuccess = (account: AccountResponse) => {
		setIsEditDialogOpen(false);
		setSelectedAccountForEdit(null);
		setRefreshTrigger((prev) => prev + 1);
		toast.success(`Account '${account.name}' updated successfully!`);
	};

	const handleDeactivateAccount = async (accountId: string) => {
		try {
			const response = await fetch(`/api/accounts/${accountId}/deactivate`, {
				method: 'POST',
			});

			if (!response.ok) {
				const errorData = await response.json();
				throw new Error(errorData.message || 'Failed to deactivate account');
			}

			const result = await response.json();
			toast.success(result.message);
			setRefreshTrigger((prev) => prev + 1);
		} catch (error) {
			const message =
				error instanceof Error ? error.message : 'Failed to deactivate account';
			toast.error(message);
			throw error;
		}
	};

	const handleViewTransactions = (accountId: string) => {
		void accountId; // Acknowledged unused parameter - TODO: Navigate to transactions page filtered by account
		toast.info('Transaction view will be implemented in a future update');
	};

	return (
		<div className='flex flex-col gap-4 py-4 md:gap-6 md:py-6'>
			<div className='px-4 lg:px-6'>
				{/* Page Header */}
				<div className='flex items-center justify-between'>
					<div>
						<h1 className='text-3xl font-bold tracking-tight'>
							Account Management
						</h1>
						<p className='text-muted-foreground'>
							Create and manage your financial accounts across all types
						</p>
					</div>
					<Button
						onClick={handleCreateAccount}
						size='lg'
						className='min-h-[44px]'>
						<Plus className='h-4 w-4 mr-2' />
						New Account
					</Button>
				</div>
			</div>

			<div className='px-4 lg:px-6'>
				{/* Main Content */}
				<Tabs
					value={activeTab}
					onValueChange={setActiveTab}
					className='space-y-6'>
					<div className='flex items-center justify-between'>
						<TabsList>
							<TabsTrigger value='list' className='min-h-[44px]'>
								Your Accounts
							</TabsTrigger>
							<TabsTrigger value='create' className='min-h-[44px]'>
								Create Account
							</TabsTrigger>
						</TabsList>

						{/* Show Inactive Toggle (only on list tab) */}
						{activeTab === 'list' && (
							<div className='flex items-center space-x-2'>
								<Switch
									id='show-inactive'
									checked={showInactive}
									onCheckedChange={setShowInactive}
								/>
								<Label
									htmlFor='show-inactive'
									className='flex items-center space-x-1'>
									{showInactive ? (
										<Eye className='h-4 w-4' />
									) : (
										<EyeOff className='h-4 w-4' />
									)}
									<span>Show inactive accounts</span>
								</Label>
							</div>
						)}
					</div>

					<TabsContent value='list' className='space-y-6'>
						{/* Account Overview Cards */}
						<AccountsOverview key={refreshTrigger} />
						
						{/* Detailed Account List */}
						<AccountsList
							key={refreshTrigger} // Force refresh when needed
							onEditAccount={handleEditAccount}
							onViewTransactions={handleViewTransactions}
							onDeactivateAccount={setSelectedAccountForDeactivation}
							includeInactive={showInactive}
						/>
					</TabsContent>

					<TabsContent value='create' className='space-y-6'>
						<Card>
							<CardHeader>
								<CardTitle>Create New Account</CardTitle>
								<CardDescription>
									Add a new financial account to track your money and manage
									your finances effectively.
								</CardDescription>
							</CardHeader>
							<CardContent>
								<AccountCreateForm
									onSuccess={(account) => {
										handleCreateSuccess(account);
										setActiveTab('list');
									}}
									onCancel={() => setActiveTab('list')}
								/>
							</CardContent>
						</Card>
					</TabsContent>
				</Tabs>
			</div>

			{/* Create Account Dialog */}
			<Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
				<DialogContent className='sm:max-w-[600px] max-h-[90vh] overflow-y-auto'>
					<DialogHeader>
						<DialogTitle>Create New Account</DialogTitle>
					</DialogHeader>
					<AccountCreateForm
						onSuccess={handleCreateSuccess}
						onCancel={() => setIsCreateDialogOpen(false)}
						className='border-0 shadow-none'
					/>
				</DialogContent>
			</Dialog>

			{/* Edit Account Dialog */}
			<Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
				<DialogContent className='sm:max-w-[600px] max-h-[90vh] overflow-y-auto'>
					<DialogHeader>
						<DialogTitle>Edit Account</DialogTitle>
					</DialogHeader>
					{selectedAccountForEdit && (
						<AccountEditForm
							accountId={selectedAccountForEdit.id}
							onSuccess={handleEditSuccess}
							onCancel={() => {
								setIsEditDialogOpen(false);
								setSelectedAccountForEdit(null);
							}}
							className='border-0 shadow-none'
						/>
					)}
				</DialogContent>
			</Dialog>

			{/* Deactivation Dialog */}
			<AccountDeactivationDialog
				account={selectedAccountForDeactivation}
				isOpen={!!selectedAccountForDeactivation}
				onClose={() => setSelectedAccountForDeactivation(null)}
				onConfirm={handleDeactivateAccount}
			/>
		</div>
	);
}
