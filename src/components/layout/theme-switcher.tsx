'use client';

import { MoonIcon, SunIcon } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Toggle } from '@/components/ui/toggle';
import { useEffect, useState } from 'react';

export function ThemeSwitcher() {
	const { theme, setTheme } = useTheme();
	const [mounted, setMounted] = useState(false);

	// Prevent hydration mismatch (next-themes sets theme after mount)
	useEffect(() => {
		setMounted(true);
	}, []);

	if (!mounted) {
		return null;
	}

	return (
		<Toggle
			variant='outline'
			className='group size-9 data-[state=on]:bg-transparent data-[state=on]:hover:bg-muted'
			pressed={theme === 'dark'}
			onPressedChange={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
			aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
			{/* Moon appears when dark mode is ON */}
			<MoonIcon
				size={16}
				className='shrink-0 scale-0 opacity-0 transition-all group-data-[state=on]:scale-100 group-data-[state=on]:opacity-100'
				aria-hidden='true'
			/>
			{/* Sun appears when dark mode is OFF */}
			<SunIcon
				size={16}
				className='absolute shrink-0 scale-100 opacity-100 transition-all group-data-[state=on]:scale-0 group-data-[state=on]:opacity-0'
				aria-hidden='true'
			/>
		</Toggle>
	);
}
