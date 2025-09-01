'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';
import type { User } from '@/lib/auth';

interface AuthGuardProps {
	children: React.ReactNode;
	fallback?: React.ReactNode;
	redirectTo?: string;
	requireVerified?: boolean;
}

export function AuthGuard({ 
	children, 
	fallback, 
	redirectTo = '/sign-in',
	requireVerified = false
}: AuthGuardProps) {
	const [user, setUser] = useState<User | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const router = useRouter();

	useEffect(() => {
		const checkAuth = async () => {
			try {
				const session = await authClient.getSession();
				if (session.data?.user) {
					const userData = session.data.user;
					
					// Check if verification is required but user isn't verified
					if (requireVerified && !userData.emailVerified) {
						router.push('/sign-in?message=verify-email');
						return;
					}
					
					setUser(userData);
				} else {
					// No user session, redirect to sign-in
					router.push(redirectTo);
					return;
				}
			} catch (error) {
				console.error('Auth check failed:', error);
				router.push(redirectTo);
				return;
			} finally {
				setIsLoading(false);
			}
		};

		checkAuth();
		
		// Set up periodic session check
		const interval = setInterval(() => {
			checkAuth();
		}, 60000); // Check every minute

		return () => {
			clearInterval(interval);
		};
	}, [router, redirectTo, requireVerified]);

	if (isLoading) {
		return fallback || <AuthLoadingSpinner />;
	}

	if (!user) {
		return fallback || <AuthLoadingSpinner />;
	}

	return <>{children}</>;
}

function AuthLoadingSpinner() {
	return (
		<div className="flex min-h-screen items-center justify-center">
			<div className="flex flex-col items-center gap-2">
				<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
				<p className="text-sm text-muted-foreground">Loading...</p>
			</div>
		</div>
	);
}

// Hook for accessing user in protected routes
export function useAuth() {
	const [user, setUser] = useState<User | null>(null);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		const getUser = async () => {
			try {
				const session = await authClient.getSession();
				setUser(session.data?.user || null);
			} catch (error) {
				console.error('Failed to get user session:', error);
				setUser(null);
			} finally {
				setIsLoading(false);
			}
		};

		getUser();
		
		// Set up periodic session check
		const interval = setInterval(() => {
			getUser();
		}, 300000); // Check every 5 minutes

		return () => {
			clearInterval(interval);
		};
	}, []);

	return { user, isLoading };
}