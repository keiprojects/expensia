'use client';

import { cn } from '@/lib/utils';
import { 
	calculatePasswordStrength, 
	getPasswordRequirements, 
	getPasswordStrengthColor, 
	getPasswordStrengthText,
	type PasswordStrength as PasswordStrengthType 
} from '@/lib/password-strength';
import { CheckCircle2, XCircle } from 'lucide-react';
import { useMemo } from 'react';

interface PasswordStrengthProps {
	password: string;
	showRequirements?: boolean;
	className?: string;
	onChange?: (strength: PasswordStrengthType) => void;
}

export function PasswordStrength({ 
	password, 
	showRequirements = true, 
	className,
	onChange 
}: PasswordStrengthProps) {
	const result = useMemo(() => {
		const calculatedResult = calculatePasswordStrength(password);
		onChange?.(calculatedResult.strength);
		return calculatedResult;
	}, [password, onChange]);

	const { strength, score, feedback } = result;
	const requirements = useMemo(() => getPasswordRequirements(password), [password]);
	const strengthColor = getPasswordStrengthColor(strength);
	const strengthText = getPasswordStrengthText(strength);

	if (!password) return null;

	return (
		<div className={cn('space-y-2', className)}>
			{/* Strength indicator */}
			<div className="flex items-center justify-between">
				<span className="text-sm text-muted-foreground">Password strength:</span>
				<span className={cn('text-sm font-medium', strengthColor)}>
					{strengthText}
				</span>
			</div>

			{/* Visual strength bar */}
			<div className="w-full bg-muted rounded-full h-2">
				<div
					role="progressbar"
					className={cn(
						'h-2 rounded-full transition-all duration-300',
						strength === 'very-weak' && 'bg-red-500',
						strength === 'weak' && 'bg-red-500', 
						strength === 'medium' && 'bg-yellow-500',
						strength === 'strong' && 'bg-green-500'
					)}
					style={{ width: `${score}%` }}
				/>
			</div>

			{/* Requirements checklist or feedback */}
			{showRequirements && (
				<div className="space-y-1 pt-1">
					{strength === 'strong' && feedback.length > 0 ? (
						// Show positive feedback for strong passwords
						feedback.map((message, index) => (
							<div key={index} className="flex items-center space-x-2 text-sm">
								<CheckCircle2 className="h-3 w-3 text-green-500 flex-shrink-0" />
								<span className="text-green-700 dark:text-green-400">
									{message}
								</span>
							</div>
						))
					) : (
						// Show requirements checklist
						requirements.map((requirement, index) => (
							<div key={index} className="flex items-center space-x-2 text-sm">
								{requirement.met ? (
									<CheckCircle2 className="h-3 w-3 text-green-500 flex-shrink-0" />
								) : (
									<XCircle className="h-3 w-3 text-muted-foreground flex-shrink-0" />
								)}
								<span className={cn(
									requirement.met ? 'text-green-700 dark:text-green-400' : 'text-muted-foreground'
								)}>
									{requirement.text}
								</span>
							</div>
						))
					)}
				</div>
			)}
		</div>
	);
}