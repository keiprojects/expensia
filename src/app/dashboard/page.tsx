import { ChartAreaInteractive } from '@/components/chart-area-interactive';
import { DataTable } from '@/components/data-table';
import { SectionCards } from '@/components/section-cards';
import { AccountsOverview } from '@/components/financial/accounts-overview';

import data from './data.json';

export default function DashboardPage() {
	return (
		<div className='flex flex-col gap-4 py-4 md:gap-6 md:py-6'>
			<div className='px-4 lg:px-6'>
				<div className='mb-6'>
					<h1 className='text-3xl font-bold tracking-tight'>Dashboard</h1>
					<p className='text-muted-foreground'>
						Overview of your financial accounts and recent activity
					</p>
				</div>
				<AccountsOverview />
			</div>
			{/* <SectionCards /> */}
			<div className='px-4 lg:px-6'>
				<ChartAreaInteractive />
			</div>
			<DataTable data={data} />
		</div>
	);
}
