import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

export async function GET(request: NextRequest) {
	try {
		const session = await auth.api.getSession({
			headers: request.headers,
		});
		
		return NextResponse.json({
			hasSession: !!session,
			hasUser: !!session?.user,
			userId: session?.user?.id,
			userName: session?.user?.name,
		});
	} catch (error) {
		console.error('Auth debug error:', error);
		return NextResponse.json(
			{ 
				error: 'Failed to get session',
				message: error instanceof Error ? error.message : 'Unknown error'
			},
			{ status: 500 }
		);
	}
}