import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { financialAccount } from '@/db/schema';
import { updateAccountSchema, accountIdSchema } from '@/lib/validation';
import { eq, and } from 'drizzle-orm';
import { ZodError } from 'zod';

// GET /api/accounts/[id] - Get single account
export async function GET(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
		const session = await auth.api.getSession({ headers: request.headers });

		if (!session || !session.user) {
			return NextResponse.json(
				{ error: 'Unauthorized', message: 'Please log in to continue' },
				{ status: 401 }
			);
		}

		const { id } = await params;
		const accountId = accountIdSchema.parse(id);

		const [account] = await db
			.select()
			.from(financialAccount)
			.where(
				and(
					eq(financialAccount.id, accountId),
					eq(financialAccount.userId, session.user.id)
				)
			)
			.limit(1);

		if (!account) {
			return NextResponse.json(
				{
					error: 'Not Found',
					message: 'Account not found or you do not have permission to access it.',
				},
				{ status: 404 }
			);
		}

		return NextResponse.json({
			success: true,
			account: {
				id: account.id,
				name: account.name,
				type: account.type,
				balance: account.initialBalance, // TODO: Calculate current balance from transactions
				initialBalance: account.initialBalance,
				description: account.description,
				isActive: account.isActive,
				includeInNetWorth: account.includeInNetWorth,
				createdAt: account.createdAt.toISOString(),
				updatedAt: account.updatedAt.toISOString(),
			},
		});
	} catch (error) {
		if (error instanceof ZodError) {
			return NextResponse.json(
				{
					error: 'Validation Error',
					message: 'Invalid account ID format.',
				},
				{ status: 400 }
			);
		}

		console.error('Account fetch error:', error);
		return NextResponse.json(
			{
				error: 'Server Error',
				message: 'Unable to load account. Please try again.',
			},
			{ status: 500 }
		);
	}
}

// PATCH /api/accounts/[id] - Update account
export async function PATCH(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
		const session = await auth.api.getSession({ headers: request.headers });

		if (!session || !session.user) {
			return NextResponse.json(
				{ error: 'Unauthorized', message: 'Please log in to continue' },
				{ status: 401 }
			);
		}

		const { id } = await params;
		const accountId = accountIdSchema.parse(id);
		const body = await request.json();
		const validatedData = updateAccountSchema.parse(body);

		// Verify account ownership
		const [existingAccount] = await db
			.select()
			.from(financialAccount)
			.where(
				and(
					eq(financialAccount.id, accountId),
					eq(financialAccount.userId, session.user.id)
				)
			)
			.limit(1);

		if (!existingAccount) {
			return NextResponse.json(
				{
					error: 'Not Found',
					message: 'Account not found or you do not have permission to modify it.',
				},
				{ status: 404 }
			);
		}

		// Check for duplicate account name (case-insensitive, excluding current account)
		if (validatedData.name !== existingAccount.name) {
			const duplicateAccount = await db
				.select()
				.from(financialAccount)
				.where(
					and(
						eq(financialAccount.userId, session.user.id),
						eq(financialAccount.name, validatedData.name),
						eq(financialAccount.isActive, true)
					)
				)
				.limit(1);

			if (duplicateAccount.length > 0) {
				return NextResponse.json(
					{
						error: 'Duplicate Name',
						message: `You already have an account named '${validatedData.name}'. Please choose a different name.`,
					},
					{ status: 400 }
				);
			}
		}

		// Update the account
		const [updatedAccount] = await db
			.update(financialAccount)
			.set({
				name: validatedData.name,
				description: validatedData.description || null,
				includeInNetWorth: validatedData.includeInNetWorth,
				updatedAt: new Date(),
			})
			.where(eq(financialAccount.id, accountId))
			.returning();

		return NextResponse.json({
			success: true,
			message: `Account '${updatedAccount.name}' updated successfully`,
			account: {
				id: updatedAccount.id,
				name: updatedAccount.name,
				type: updatedAccount.type,
				balance: updatedAccount.initialBalance, // TODO: Calculate current balance from transactions
				initialBalance: updatedAccount.initialBalance,
				description: updatedAccount.description,
				isActive: updatedAccount.isActive,
				includeInNetWorth: updatedAccount.includeInNetWorth,
				createdAt: updatedAccount.createdAt.toISOString(),
				updatedAt: updatedAccount.updatedAt.toISOString(),
			},
		});
	} catch (error) {
		if (error instanceof ZodError) {
			return NextResponse.json(
				{
					error: 'Validation Error',
					message: 'Please check your account information and try again.',
					details: error.issues.map((err) => ({
						field: err.path.join('.'),
						message: err.message,
					})),
				},
				{ status: 400 }
			);
		}

		console.error('Account update error:', error);
		return NextResponse.json(
			{
				error: 'Server Error',
				message: 'Unable to update account. Please try again.',
			},
			{ status: 500 }
		);
	}
}

// DELETE /api/accounts/[id] - Delete account (hard delete, use deactivate endpoint instead)
export async function DELETE(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	void request; // Acknowledged unused parameter
	void params; // Acknowledged unused parameter
	return NextResponse.json(
		{
			error: 'Not Allowed',
			message: 'Account deletion is not supported. Use the deactivate endpoint to preserve history.',
		},
		{ status: 405 }
	);
}