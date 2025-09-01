'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { authClient } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function VerifyEmailPage() {
	const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
	const [error, setError] = useState<string>('');
	const [isResending, setIsResending] = useState(false);
	const router = useRouter();
	const searchParams = useSearchParams();

	useEffect(() => {
		const token = searchParams?.get('token');
		const callbackURL = searchParams?.get('callbackURL');

		if (!token) {
			setStatus('error');
			setError('No verification token provided.');
			return;
		}

		const verifyEmail = async () => {
			try {
				const result = await authClient.verifyEmail({
					query: {
						token,
						callbackURL: callbackURL || '/dashboard'
					}
				});

				if (result.error) {
					setStatus('error');
					setError(result.error.message || 'Verification failed. The link may be expired or invalid.');
				} else {
					setStatus('success');
					toast.success('Email verified successfully! Welcome to Expensia.');
					
					// Redirect after a short delay
					setTimeout(() => {
						router.push(callbackURL || '/dashboard');
					}, 2000);
				}
			} catch (error: unknown) {
				setStatus('error');
				setError(error instanceof Error ? error.message : 'Verification failed. Please try again.');
			}
		};

		verifyEmail();
	}, [searchParams, router]);

	const handleResendVerification = async () => {
		setIsResending(true);
		try {
			// Note: This would require the user's email, which we don't have here
			// In a real implementation, you might store the email in a query param
			// or have the user re-enter their email
			toast.info('Please sign in again and we\'ll send you a new verification email.');
			router.push('/sign-in');
		} catch {
			toast.error('Failed to resend verification email. Please try signing in again.');
		} finally {
			setIsResending(false);
		}
	};

	if (status === 'verifying') {
		return (
			<div className='flex min-h-screen items-center justify-center p-6'>
				<div className='w-full max-w-md'>
					<div className='flex flex-col items-center gap-4 text-center'>
						<Loader2 className='h-12 w-12 animate-spin text-primary' />
						<h1 className='text-2xl font-bold'>Verifying your email...</h1>
						<p className='text-muted-foreground'>
							Please wait while we verify your email address.
						</p>
					</div>
				</div>
			</div>
		);
	}

	if (status === 'success') {
		return (
			<div className='flex min-h-screen items-center justify-center p-6'>
				<div className='w-full max-w-md'>
					<div className='flex flex-col items-center gap-4 text-center'>
						<div className='flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/20'>
							<CheckCircle2 className='h-6 w-6 text-green-600 dark:text-green-400' />
						</div>
						<h1 className='text-2xl font-bold'>Email verified!</h1>
						<p className='text-muted-foreground'>
							Your email has been successfully verified. You will be redirected to your dashboard shortly.
						</p>
						<Link href='/dashboard'>
							<Button className='w-full'>Continue to Dashboard</Button>
						</Link>
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className='flex min-h-screen items-center justify-center p-6'>
			<div className='w-full max-w-md'>
				<div className='flex flex-col items-center gap-4 text-center'>
					<div className='flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/20'>
						<XCircle className='h-6 w-6 text-red-600 dark:text-red-400' />
					</div>
					<h1 className='text-2xl font-bold'>Verification failed</h1>
					<p className='text-muted-foreground'>
						{error}
					</p>
					<div className='flex flex-col gap-2 w-full'>
						<Button
							onClick={handleResendVerification}
							disabled={isResending}
							className='w-full'>
							{isResending ? 'Redirecting...' : 'Get New Verification Link'}
						</Button>
						<Link href='/sign-in'>
							<Button variant='outline' className='w-full'>
								Back to Sign In
							</Button>
						</Link>
					</div>
				</div>
			</div>
		</div>
	);
}