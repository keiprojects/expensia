'use client';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PasswordStrength } from '@/components/ui/password-strength';
import { resetPasswordSchema } from '@/lib/validation';
import { authClient } from '@/lib/auth-client';
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';

export function ResetPasswordForm({
	className,
	...props
}: React.ComponentProps<'form'>) {
	const [formData, setFormData] = useState({
		token: '',
		password: '',
		confirmPassword: '',
	});
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [isLoading, setIsLoading] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);
	const [tokenValid, setTokenValid] = useState<boolean | null>(null);
	const router = useRouter();
	const searchParams = useSearchParams();

	useEffect(() => {
		const token = searchParams?.get('token');
		if (token) {
			setFormData((prev) => ({ ...prev, token }));
			// Verify token validity
			verifyToken(token);
		} else {
			setTokenValid(false);
		}
	}, [searchParams]);

	const verifyToken = async (token: string) => {
		try {
			// Here you would typically verify the token with your backend
			// For now, we'll assume it's valid if present and has minimum length
			if (token && token.length > 10) {
				setTokenValid(true);
			} else {
				setTokenValid(false);
			}
		} catch {
			setTokenValid(false);
			toast.error('Invalid or expired reset link. Please request a new one.');
		}
	};

	const handleChange = (field: string, value: string) => {
		setFormData((prev) => ({ ...prev, [field]: value }));
		// Clear field error when user starts typing
		if (errors[field]) {
			setErrors((prev) => ({ ...prev, [field]: '' }));
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsLoading(true);
		setErrors({});

		try {
			// Validate form data
			const validatedData = resetPasswordSchema.parse(formData);

			// Reset password
			const result = await authClient.resetPassword({
				token: validatedData.token,
				newPassword: validatedData.password,
			});

			if (result.error) {
				if (
					result.error.message?.includes('expired') ||
					result.error.message?.includes('invalid')
				) {
					toast.error(
						'Reset link has expired or is invalid. Please request a new one.',
					);
					router.push('/forgot-password');
				} else {
					toast.error(
						result.error.message ||
							'Failed to reset password. Please try again.',
					);
				}
			} else {
				toast.success(
					'Password reset successful! You can now sign in with your new password.',
				);
				router.push('/sign-in');
			}
		} catch (error: unknown) {
			if (error && typeof error === 'object' && 'errors' in error) {
				// Zod validation errors
				const fieldErrors: Record<string, string> = {};
				(error.errors as Array<{ path?: string[]; message: string }>).forEach(
					(err) => {
						if (err.path) {
							fieldErrors[err.path[0]] = err.message;
						}
					},
				);
				setErrors(fieldErrors);
			} else {
				toast.error('Failed to reset password. Please try again.');
			}
		} finally {
			setIsLoading(false);
		}
	};

	if (tokenValid === null) {
		return (
			<div className={cn('flex flex-col gap-6 items-center', className)}>
				<div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary'></div>
				<p className='text-muted-foreground'>Verifying reset link...</p>
			</div>
		);
	}

	if (tokenValid === false) {
		return (
			<div className={cn('flex flex-col gap-6', className)}>
				<div className='flex flex-col items-center gap-2 text-center'>
					<div className='flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/20'>
						<svg
							className='h-6 w-6 text-red-600 dark:text-red-400'
							fill='none'
							stroke='currentColor'
							viewBox='0 0 24 24'>
							<path
								strokeLinecap='round'
								strokeLinejoin='round'
								strokeWidth={2}
								d='M6 18L18 6M6 6l12 12'
							/>
						</svg>
					</div>
					<h1 className='text-2xl font-bold'>Invalid Reset Link</h1>
					<p className='text-muted-foreground text-sm text-balance'>
						This password reset link is invalid or has expired. Please request a
						new one.
					</p>
				</div>

				<div className='grid gap-4'>
					<Link href='/forgot-password'>
						<Button className='w-full'>Request New Reset Link</Button>
					</Link>
					<Link href='/sign-in'>
						<Button variant='outline' className='w-full'>
							Back to Sign In
						</Button>
					</Link>
				</div>
			</div>
		);
	}

	return (
		<form
			className={cn('flex flex-col gap-6', className)}
			onSubmit={handleSubmit}
			{...props}>
			<div className='flex flex-col items-center gap-2 text-center'>
				<h1 className='text-2xl font-bold'>Reset your password</h1>
				<p className='text-muted-foreground text-sm text-balance'>
					Enter your new password below. Make sure it&apos;s strong and secure.
				</p>
			</div>
			<div className='grid gap-6'>
				<div className='grid gap-3'>
					<Label htmlFor='password'>New Password</Label>
					<div className='relative'>
						<Input
							id='password'
							type={showPassword ? 'text' : 'password'}
							value={formData.password}
							onChange={(e) => handleChange('password', e.target.value)}
							required
							className={errors.password ? 'border-red-500 pr-10' : 'pr-10'}
						/>
						<Button
							type='button'
							variant='ghost'
							size='icon'
							className='absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent'
							onClick={() => setShowPassword(!showPassword)}>
							{showPassword ? (
								<EyeOff className='h-4 w-4' />
							) : (
								<Eye className='h-4 w-4' />
							)}
							<span className='sr-only'>
								{showPassword ? 'Hide password' : 'Show password'}
							</span>
						</Button>
					</div>
					{errors.password && (
						<p className='text-sm text-red-500'>{errors.password}</p>
					)}
					<PasswordStrength password={formData.password} />
				</div>

				<div className='grid gap-3'>
					<Label htmlFor='confirmPassword'>Confirm New Password</Label>
					<div className='relative'>
						<Input
							id='confirmPassword'
							type={showConfirmPassword ? 'text' : 'password'}
							value={formData.confirmPassword}
							onChange={(e) => handleChange('confirmPassword', e.target.value)}
							required
							className={
								errors.confirmPassword ? 'border-red-500 pr-10' : 'pr-10'
							}
						/>
						<Button
							type='button'
							variant='ghost'
							size='icon'
							className='absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent'
							onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
							{showConfirmPassword ? (
								<EyeOff className='h-4 w-4' />
							) : (
								<Eye className='h-4 w-4' />
							)}
							<span className='sr-only'>
								{showConfirmPassword ? 'Hide password' : 'Show password'}
							</span>
						</Button>
					</div>
					{errors.confirmPassword && (
						<p className='text-sm text-red-500'>{errors.confirmPassword}</p>
					)}
				</div>

				<Button type='submit' className='w-full' disabled={isLoading}>
					{isLoading ? 'Updating password...' : 'Update Password'}
				</Button>

				<div className='text-center'>
					<Link
						href='/sign-in'
						className='text-sm text-muted-foreground hover:text-primary'>
						Remember your password? Sign in
					</Link>
				</div>
			</div>
		</form>
	);
}
