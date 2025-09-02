'use client';

import * as React from 'react';
import {
	AudioWaveform,
	Command,
	GalleryVerticalEnd,
	PieChart,
	Settings2,
	SquareTerminal,
	Wallet,
	TrendingUp,
	Receipt,
	BarChart3,
	Home,
} from 'lucide-react';

import { NavMain } from './nav-main';

import { NavUser } from './nav-user';

import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarRail,
} from '@/components/ui/sidebar';
import { IconInnerShadowTop } from '@tabler/icons-react';
import { NavProjects } from './nav-projects';
import Link from 'next/link';
import { authClient } from '@/lib/auth-client';

// This is sample data.
const data = {
	user: {
		id: '1',
		name: 'shadcn',
		email: 'm@example.com',
		emailVerified: true,
		createdAt: new Date(),
		updatedAt: new Date(),
		image: '/shadcn.jpg',
	},
	teams: [
		{
			name: 'Acme Inc',
			logo: GalleryVerticalEnd,
			plan: 'Enterprise',
		},
		{
			name: 'Acme Corp.',
			logo: AudioWaveform,
			plan: 'Startup',
		},
		{
			name: 'Evil Corp.',
			logo: Command,
			plan: 'Free',
		},
	],
	navMain: [
		{
			title: 'Dashboard',
			url: '/dashboard',
			icon: Home,
		},
		{
			title: 'Accounts',
			url: '/dashboard/accounts',
			icon: Wallet,
			items: [
				{
					title: 'All Accounts',
					url: '/dashboard/accounts',
				},
				{
					title: 'Regular Accounts',
					url: '/dashboard/accounts?type=REGULAR',
				},
				{
					title: 'Savings',
					url: '/dashboard/accounts?type=SAVINGS',
				},
				{
					title: 'Credit Cards',
					url: '/dashboard/accounts?type=CREDIT',
				},
			],
		},
		{
			title: 'Transactions',
			url: '/dashboard/transactions',
			icon: Receipt,
			items: [
				{
					title: 'All Transactions',
					url: '/dashboard/transactions',
				},
				{
					title: 'Income',
					url: '/dashboard/transactions?type=income',
				},
				{
					title: 'Expenses',
					url: '/dashboard/transactions?type=expense',
				},
				{
					title: 'Transfers',
					url: '/dashboard/transactions?type=transfer',
				},
			],
		},
		{
			title: 'Reports',
			url: '/dashboard/reports',
			icon: BarChart3,
			items: [
				{
					title: 'Net Worth',
					url: '/dashboard/reports/net-worth',
				},
				{
					title: 'Cash Flow',
					url: '/dashboard/reports/cash-flow',
				},
				{
					title: 'Budget Analysis',
					url: '/dashboard/reports/budget',
				},
				{
					title: 'Account Trends',
					url: '/dashboard/reports/trends',
				},
			],
		},
		{
			title: 'Settings',
			url: '/dashboard/settings',
			icon: Settings2,
			items: [
				{
					title: 'Profile',
					url: '/dashboard/settings/profile',
				},
				{
					title: 'Categories',
					url: '/dashboard/settings/categories',
				},
				{
					title: 'Security',
					url: '/dashboard/settings/security',
				},
				{
					title: 'Preferences',
					url: '/dashboard/settings/preferences',
				},
			],
		},
	],
	projects: [
		{
			name: 'Quick Actions',
			url: '/dashboard/quick-actions',
			icon: SquareTerminal,
		},
		{
			name: 'Budget Goals',
			url: '/dashboard/budgets',
			icon: PieChart,
		},
		{
			name: 'Financial Health',
			url: '/dashboard/health',
			icon: TrendingUp,
		},
	],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
	const { data: session, isPending } = authClient.useSession();
	return (
		<Sidebar collapsible='icon' {...props}>
			<SidebarHeader>
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton
							asChild
							className='data-[slot=sidebar-menu-button]:!p-1.5'>
							<Link href='/dashboard'>
								<IconInnerShadowTop className='!size-5' />
								<span className='text-base font-semibold'>Expensia</span>
							</Link>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarHeader>
			<SidebarContent>
				<NavMain items={data.navMain} />
				<NavProjects projects={data.projects} />
			</SidebarContent>
			<SidebarFooter>
				{isPending ? (
					<div className='px-4 py-2 text-sm text-muted-foreground'>
						Loading...
					</div>
				) : session?.user ? (
					<NavUser user={session.user} />
				) : (
					<div className='px-4 py-2 text-sm text-muted-foreground'>
						Not signed in
					</div>
				)}
			</SidebarFooter>
			<SidebarRail />
		</Sidebar>
	);
}
