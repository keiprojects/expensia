'use client';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { forgotPasswordSchema } from '@/lib/validation';
import { authClient } from '@/lib/auth-client';
import { useState } from 'react';
import { toast } from 'sonner';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export function ForgotPasswordForm({
	className,
	...props
}: React.ComponentProps<'form'>) {
	const [email, setEmail] = useState('');
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [isLoading, setIsLoading] = useState(false);
	const [emailSent, setEmailSent] = useState(false);
	// const router = useRouter();

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsLoading(true);
		setErrors({});

		try {
			// Validate email
			const validatedData = forgotPasswordSchema.parse({ email });
			
			// Send password reset email
			const result = await authClient.forgetPassword({
				email: validatedData.email,
				redirectTo: `${window.location.origin}/reset-password`
			});

			if (result.error) {
				toast.error(result.error.message || 'Failed to send reset email. Please try again.');
			} else {
				setEmailSent(true);
				toast.success('If this email exists, you\'ll receive reset instructions within a few minutes.');
			}
		} catch (error: unknown) {
			if (error && typeof error === 'object' && 'errors' in error) {
				// Zod validation errors
				const fieldErrors: Record<string, string> = {};
				(error.errors as Array<{path?: string[]; message: string}>).forEach((err) => {
					if (err.path) {
						fieldErrors[err.path[0]] = err.message;
					}
				});
				setErrors(fieldErrors);
			} else {
				toast.error('Failed to send reset email. Please try again.');
			}
		} finally {
			setIsLoading(false);
		}
	};

	const handleResendEmail = async () => {
		if (!email) return;
		
		setIsLoading(true);
		try {
			await authClient.forgetPassword({
				email,
				redirectTo: `${window.location.origin}/reset-password`
			});
			toast.success('Reset instructions sent again. Please check your email.');
		} catch {
			toast.error('Failed to resend email. Please try again.');
		} finally {
			setIsLoading(false);
		}
	};

	if (emailSent) {
		return (
			<div className={cn('flex flex-col gap-6', className)}>
				<div className='flex flex-col items-center gap-2 text-center'>
					<div className='flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/20'>
						<svg
							className='h-6 w-6 text-green-600 dark:text-green-400'
							fill='none'
							stroke='currentColor'
							viewBox='0 0 24 24'>
							<path
								strokeLinecap='round'
								strokeLinejoin='round'
								strokeWidth={2}
								d='M5 13l4 4L19 7'
							/>
						</svg>
					</div>
					<h1 className='text-2xl font-bold'>Check your email</h1>
					<p className='text-muted-foreground text-sm text-balance'>
						If an account with <strong>{email}</strong> exists, we&apos;ve sent password reset instructions.
					</p>
				</div>

				<div className='grid gap-4'>
					<p className='text-sm text-muted-foreground text-center'>
						Didn&apos;t receive the email? Check your spam folder or try again.
					</p>
					
					<Button
						type='button'
						variant='outline'
						onClick={handleResendEmail}
						disabled={isLoading}
						className='w-full'>
						{isLoading ? 'Sending...' : 'Resend Email'}
					</Button>

					<Link href='/sign-in' className='flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-primary'>
						<ArrowLeft className='h-4 w-4' />
						Back to Sign In
					</Link>
				</div>
			</div>
		);
	}

	return (
		<form className={cn('flex flex-col gap-6', className)} onSubmit={handleSubmit} {...props}>
			<div className='flex flex-col items-center gap-2 text-center'>
				<h1 className='text-2xl font-bold'>Forgot your password?</h1>
				<p className='text-muted-foreground text-sm text-balance'>
					Enter your email address and we&apos;ll send you instructions to reset your password.
				</p>
			</div>
			<div className='grid gap-6'>
				<div className='grid gap-3'>
					<Label htmlFor='email'>Email</Label>
					<Input 
						id='email' 
						type='email' 
						placeholder='m@example.com' 
						value={email}
						onChange={(e) => setEmail(e.target.value)}
						required 
						className={errors.email ? 'border-red-500' : ''}
					/>
					{errors.email && (
						<p className='text-sm text-red-500'>{errors.email}</p>
					)}
				</div>
				
				<Button type='submit' className='w-full' disabled={isLoading}>
					{isLoading ? 'Sending instructions...' : 'Send Reset Instructions'}
				</Button>

				<div className='text-center'>
					<Link href='/sign-in' className='flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-primary'>
						<ArrowLeft className='h-4 w-4' />
						Back to Sign In
					</Link>
				</div>
			</div>
		</form>
	);
}