export type PasswordStrength = 'very-weak' | 'weak' | 'medium' | 'strong';

export interface PasswordRequirement {
	text: string;
	met: boolean;
}

export interface PasswordStrengthResult {
	score: number;
	strength: PasswordStrength;
	feedback: string[];
}

export function calculatePasswordStrength(password: string): PasswordStrengthResult {
	if (!password) return {
		score: 0,
		strength: 'very-weak',
		feedback: ['Password is required']
	};
	
	let score = 0;
	const feedback: string[] = [];
	const maxScore = 100;
	
	// Length scoring
	if (password.length >= 8) score += 20;
	else feedback.push('Use at least 8 characters');
	
	if (password.length >= 12) score += 10;
	
	// Character type checks
	if (/[A-Z]/.test(password)) score += 20;
	else feedback.push('Add uppercase letters');
	
	if (/[a-z]/.test(password)) score += 20;
	else feedback.push('Add lowercase letters');
	
	if (/[0-9]/.test(password)) score += 15;
	else feedback.push('Add numbers');
	
	if (/[^A-Za-z0-9]/.test(password)) score += 15;
	else feedback.push('Add special characters');
	
	// Bonus points for variety and length
	if (password.length >= 16) score += 5;
	if (/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{12,}$/.test(password)) {
		score += 5;
	}
	
	let strength: PasswordStrength;
	if (score < 25) strength = 'very-weak';
	else if (score < 50) strength = 'weak';
	else if (score < 75) strength = 'medium';
	else strength = 'strong';
	
	// Positive feedback for strong passwords
	if (strength === 'strong') {
		feedback.length = 0; // Clear negative feedback
		feedback.push('Excellent password strength');
	}
	
	return {
		score: Math.min(score, maxScore),
		strength,
		feedback
	};
}

export function getPasswordRequirements(password: string): PasswordRequirement[] {
	return [
		{
			text: 'At least 8 characters',
			met: password.length >= 8
		},
		{
			text: 'One uppercase letter (A-Z)',
			met: /[A-Z]/.test(password)
		},
		{
			text: 'One lowercase letter (a-z)',
			met: /[a-z]/.test(password)
		},
		{
			text: 'One number (0-9)',
			met: /[0-9]/.test(password)
		},
		{
			text: 'One special character (!@#$%^&*)',
			met: /[^A-Za-z0-9]/.test(password)
		}
	];
}

export function getPasswordStrengthColor(strength: PasswordStrength): string {
	switch (strength) {
		case 'very-weak': return 'text-red-500';
		case 'weak': return 'text-red-500';
		case 'medium': return 'text-yellow-500';
		case 'strong': return 'text-green-500';
	}
}

export function getPasswordStrengthText(strength: PasswordStrength): string {
	switch (strength) {
		case 'very-weak': return 'Very Weak';
		case 'weak': return 'Weak';
		case 'medium': return 'Medium';
		case 'strong': return 'Strong';
	}
}