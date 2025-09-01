'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { authClient } from '@/lib/auth-client';
import type { User, Session } from '@/lib/auth';

interface AuthContextValue {
	user: User | null;
	session: Session | null;
	isLoading: boolean;
	signOut: () => Promise<void>;
	refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
	const [user, setUser] = useState<User | null>(null);
	const [session, setSession] = useState<Session | null>(null);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		const initAuth = async () => {
			try {
				const sessionData = await authClient.getSession();
				if (sessionData.data) {
					setSession(sessionData.data);
					setUser(sessionData.data.user);
				}
			} catch (error) {
				console.error('Failed to initialize auth:', error);
			} finally {
				setIsLoading(false);
			}
		};

		initAuth();

		// Set up periodic session refresh
		const interval = setInterval(() => {
			initAuth();
		}, 300000); // Check every 5 minutes

		return () => {
			clearInterval(interval);
		};
	}, []);

	const signOut = async () => {
		try {
			await authClient.signOut();
			setUser(null);
			setSession(null);
		} catch (error) {
			console.error('Sign out failed:', error);
		}
	};

	const refreshSession = async () => {
		try {
			const sessionData = await authClient.getSession();
			if (sessionData.data) {
				setSession(sessionData.data);
				setUser(sessionData.data.user);
			}
		} catch (error) {
			console.error('Failed to refresh session:', error);
		}
	};

	const value: AuthContextValue = {
		user,
		session,
		isLoading,
		signOut,
		refreshSession,
	};

	return (
		<AuthContext.Provider value={value}>
			{children}
		</AuthContext.Provider>
	);
}

export function useAuthContext() {
	const context = useContext(AuthContext);
	if (context === undefined) {
		throw new Error('useAuthContext must be used within an AuthProvider');
	}
	return context;
}