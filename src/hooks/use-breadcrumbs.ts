'use client';

import { usePathname } from 'next/navigation';

export function useBreadcrumbs() {
	const pathname = usePathname();

	// Split into segments, ignoring empty strings
	const segments = pathname.split('/').filter(Boolean);

	// Build breadcrumb items with labels and hrefs
	return segments.map((segment, index) => {
		return {
			label: segment.charAt(0).toUpperCase() + segment.slice(1), // Capitalize
			href: '/' + segments.slice(0, index + 1).join('/'),
		};
	});
}
