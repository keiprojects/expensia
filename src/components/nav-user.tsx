'use client';

import {
	IconDotsVertical,
	IconNotification,
	IconUserCircle,
} from '@tabler/icons-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	useSidebar,
} from '@/components/ui/sidebar';
import { User } from '@/lib/auth';
import { CogIcon, LogOutIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';
import { toast } from 'sonner';

interface UserDropdownProps {
	user: User;
}

export function NavUser({ user }: UserDropdownProps) {
	const { isMobile } = useSidebar();

	return (
		<SidebarMenu>
			<SidebarMenuItem>
				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<SidebarMenuButton
							size='lg'
							className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground'>
							{user.image ? (
								<Avatar className='h-8 w-8 rounded-lg'>
									<AvatarImage src={user.image} alt={user.name} />
								</Avatar>
							) : (
								<Avatar className='h-8 w-8 rounded-lg'>
									<AvatarFallback className='rounded-lg'>CN</AvatarFallback>
								</Avatar>
							)}
							<div className='grid flex-1 text-left text-sm leading-tight'>
								<span className='truncate font-medium'>{user.name}</span>
								<span className='text-muted-foreground truncate text-xs'>
									{user.email}
								</span>
							</div>
							<IconDotsVertical className='ml-auto size-4' />
						</SidebarMenuButton>
					</DropdownMenuTrigger>
					<DropdownMenuContent
						className='w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg'
						side={isMobile ? 'bottom' : 'right'}
						align='end'
						sideOffset={4}>
						<DropdownMenuLabel className='p-0 font-normal'>
							<div className='flex items-center gap-2 px-1 py-1.5 text-left text-sm'>
								{user.image ? (
									<Avatar className='h-8 w-8 rounded-lg'>
										<AvatarImage src={user.image} alt={user.name} />
									</Avatar>
								) : (
									<Avatar className='h-8 w-8 rounded-lg'>
										<AvatarFallback className='rounded-lg'>CN</AvatarFallback>
									</Avatar>
								)}
								<div className='grid flex-1 text-left text-sm leading-tight'>
									<span className='truncate font-medium'>{user.name}</span>
									<span className='text-muted-foreground truncate text-xs'>
										{user.email}
									</span>
								</div>
							</div>
						</DropdownMenuLabel>
						<DropdownMenuSeparator />
						<DropdownMenuGroup>
							<DropdownMenuItem>
								<IconUserCircle />
								Profile
							</DropdownMenuItem>
							<DropdownMenuItem>
								<CogIcon />
								Settings
							</DropdownMenuItem>
							<DropdownMenuItem>
								<IconNotification />
								Notifications
							</DropdownMenuItem>
						</DropdownMenuGroup>
						<DropdownMenuSeparator />
						<SignOutItem />
					</DropdownMenuContent>
				</DropdownMenu>
			</SidebarMenuItem>
		</SidebarMenu>
	);
}

function SignOutItem() {
	const router = useRouter();

	async function handleSignOut() {
		const { error } = await authClient.signOut();
		if (error) {
			toast.error(error.message || 'Something went wrong');
		} else {
			toast.success('Signed out successfully');
			router.push('/sign-in');
		}
	}

	return (
		<DropdownMenuItem onClick={handleSignOut}>
			<LogOutIcon className='size-4' /> <span>Sign out</span>
		</DropdownMenuItem>
	);
}
