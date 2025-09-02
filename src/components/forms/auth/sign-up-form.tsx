'use client';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';

import { registrationSchema } from '@/lib/validation';
import { authClient } from '@/lib/auth-client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { PasswordStrength } from '@/components/ui/password-strength';

export function SignUpForm({
	className,
	...props
}: React.ComponentProps<'form'>) {
	const [formData, setFormData] = useState({
		name: '',
		email: '',
		password: '',
		confirmPassword: '',
		acceptTerms: false,
	});
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [isLoading, setIsLoading] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);
	const router = useRouter();

	const handleChange = (field: string, value: string | boolean) => {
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
			const validatedData = registrationSchema.parse(formData);

			// Register user with Better Auth
			const result = await authClient.signUp.email({
				email: validatedData.email,
				password: validatedData.password,
				name: validatedData.name,
			});

			if (result.error) {
				toast.error(
					result.error.message || 'Registration failed. Please try again.',
				);
			} else {
				toast.success(
					'Registration successful! Check your email to verify your account.',
				);
				router.push('/sign-in?message=verify-email');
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
				toast.error('Registration failed. Please try again.');
			}
		} finally {
			setIsLoading(false);
		}
	};

	async function handleGoogleSignUp(provider: 'google') {
		setErrors({});
		setIsLoading(true);

		const { error } = await authClient.signIn.social({
			provider,
			callbackURL: '/dashboard',
		});
		setIsLoading(false);
		if (error) {
			toast.error('Google sign up failed. Please try again.');
		}
	}

	return (
		<form
			className={cn('flex flex-col gap-6', className)}
			onSubmit={handleSubmit}
			role='form'
			{...props}>
			<div className='flex flex-col items-center gap-2 text-center'>
				<h1 className='text-2xl font-bold'>Create an account</h1>
				<p className='text-muted-foreground text-sm text-balance'>
					Enter your details below to create an account
				</p>
			</div>
			<div className='grid gap-6'>
				<div className='grid gap-3'>
					<Label htmlFor='name'>Full Name</Label>
					<Input
						id='name'
						type='text'
						placeholder='John Doe'
						value={formData.name}
						onChange={(e) => handleChange('name', e.target.value)}
						required
						className={errors.name ? 'border-red-500' : ''}
					/>
					{errors.name && <p className='text-sm text-red-500'>{errors.name}</p>}
				</div>
				<div className='grid gap-3'>
					<Label htmlFor='email'>Email</Label>
					<Input
						id='email'
						type='email'
						placeholder='m@example.com'
						value={formData.email}
						onChange={(e) => handleChange('email', e.target.value)}
						required
						className={errors.email ? 'border-red-500' : ''}
					/>
					{errors.email && (
						<p className='text-sm text-red-500'>{errors.email}</p>
					)}
				</div>
				<div className='grid gap-3'>
					<Label htmlFor='password'>Password</Label>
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
					<Label htmlFor='confirmPassword'>Confirm Password</Label>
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
					{isLoading ? 'Creating account...' : 'Create Account'}
				</Button>
				<div className='after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t'>
					<span className='bg-background text-muted-foreground relative z-10 px-2'>
						Or continue with
					</span>
				</div>
				<Button
					variant='outline'
					className='w-full'
					type='button'
					onClick={() => handleGoogleSignUp('google')}>
					<svg
						xmlns='http://www.w3.org/2000/svg'
						width={20}
						height={20}
						viewBox='0 0 48 48'
						className='mr-2'>
						<path
							fill='#ffc107'
							d='M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917'></path>
						<path
							fill='#ff3d00'
							d='m6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691'></path>
						<path
							fill='#4caf50'
							d='M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.9 11.9 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44'></path>
						<path
							fill='#1976d2'
							d='M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002l6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917'></path>
					</svg>
					Continue with Google
				</Button>
			</div>
			<div className='flex items-center space-x-2'>
				<Checkbox
					id='acceptTerms'
					checked={formData.acceptTerms}
					onCheckedChange={(checked) =>
						handleChange('acceptTerms', checked as boolean)
					}
					className={errors.acceptTerms ? 'border-red-500' : ''}
				/>
				<Label
					htmlFor='acceptTerms'
					className='text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70'>
					<Button variant='link' className='p-0' asChild>
						<Link href='/terms-and-privacy' target='_blank'>
							I agree to the Terms of Service and Privacy Policy
						</Link>
					</Button>
				</Label>
			</div>
			{errors.acceptTerms && (
				<p className='text-sm text-red-500'>{errors.acceptTerms}</p>
			)}
			<div className='text-center text-sm'>
				Already have an account?{' '}
				<Link
					href='/sign-in'
					className='underline underline-offset-4 hover:text-primary'>
					Sign in
				</Link>
			</div>
		</form>
	);
}
