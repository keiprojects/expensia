import { auth } from '@/lib/auth';
import { DashboardOverview } from '@/features/dashboard/components/dashboard-overview';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
// Cache configuration for dashboard page
export const revalidate = 300; // 5 minutes

export default async function DashboardPage() {
	const session = await auth.api.getSession({
		headers: await headers(),
	});
	
	if (!session?.user) {
		redirect('/sign-in');
	}

	return (
		<div className='flex flex-col gap-4 py-4 md:gap-6 md:py-6'>
			<div className='px-4 lg:px-6'>
				<DashboardOverview userName={session.user.name || undefined} />
			</div>
		</div>
	);
}
