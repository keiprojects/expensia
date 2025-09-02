'use client';

import { cn } from '@/lib/utils';
import {
	calculatePasswordStrength,
	getPasswordRequirements,
	getPasswordStrengthText,
	type PasswordStrength as PasswordStrengthType,
} from '@/lib/password-strength';
import { CheckCircle2, XCircle } from 'lucide-react';
import { useMemo } from 'react';

interface PasswordStrengthProps {
	password: string;
	className?: string;
	onChange?: (strength: PasswordStrengthType) => void;
}

export function PasswordStrength({
	password,
	className,
	onChange,
}: PasswordStrengthProps) {
	const result = useMemo(() => {
		const calculated = calculatePasswordStrength(password);
		onChange?.(calculated.strength);
		return calculated;
	}, [password, onChange]);

	const { strength, score } = result;
	const requirements = useMemo(
		() => getPasswordRequirements(password),
		[password],
	);
	const strengthText = getPasswordStrengthText(strength);

	if (!password) return null;

	return (
		<div className={cn('mt-2 space-y-2', className)}>
			{/* Strength progress bar */}
			<div
				className='bg-border h-1 w-full overflow-hidden rounded-full'
				role='progressbar'
				aria-valuenow={score}
				aria-valuemin={0}
				aria-valuemax={100}
				aria-label='Password strength'>
				<div
					className={cn(
						'h-full transition-all duration-500 ease-out',
						strength === 'very-weak' && 'bg-red-500',
						strength === 'weak' && 'bg-orange-500',
						strength === 'medium' && 'bg-amber-500',
						strength === 'strong' && 'bg-emerald-500',
					)}
					style={{ width: `${score}%` }}
				/>
			</div>

			{/* Strength label */}
			<p className='text-sm font-medium text-foreground'>
				{strengthText}. Must contain:
			</p>

			{/* Requirements list */}
			<ul className='space-y-1.5' aria-label='Password requirements'>
				{requirements.map((req, index) => (
					<li key={index} className='flex items-center gap-2'>
						{req.met ? (
							<CheckCircle2
								size={16}
								className='text-emerald-500'
								aria-hidden='true'
							/>
						) : (
							<XCircle
								size={16}
								className='text-muted-foreground/80'
								aria-hidden='true'
							/>
						)}
						<span
							className={cn(
								'text-xs',
								req.met ? 'text-emerald-600' : 'text-muted-foreground',
							)}>
							{req.text}
						</span>
					</li>
				))}
			</ul>
		</div>
	);
}
