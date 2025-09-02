import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { recurringTransaction, financialAccount } from '@/db/schema';
import { recurringTransactionSchema } from '@/lib/validation';
import { eq, and, desc, gte } from 'drizzle-orm';
import { ZodError } from 'zod';
import { addDays, addWeeks, addMonths, addQuarters, addYears } from 'date-fns';

// POST /api/transactions/recurring - Create new recurring transaction template
export async function POST(request: NextRequest) {
	try {
		const session = await auth.api.getSession({ headers: request.headers });

		if (!session || !session.user) {
			return NextResponse.json(
				{ error: 'Unauthorized', message: 'Please log in to continue' },
				{ status: 401 }
			);
		}

		const body = await request.json();
		const validatedData = recurringTransactionSchema.parse(body);

		// Verify account exists and belongs to user
		const account = await db
			.select()
			.from(financialAccount)
			.where(
				and(
					eq(financialAccount.id, validatedData.accountId),
					eq(financialAccount.userId, session.user.id),
					eq(financialAccount.isActive, true)
				)
			)
			.limit(1);

		if (account.length === 0) {
			return NextResponse.json(
				{
					error: 'Account Not Found',
					message: 'The selected account was not found or is inactive.',
				},
				{ status: 404 }
			);
		}

		// Calculate next due date based on frequency
		const nextDueDate = calculateNextDueDate(validatedData.startDate, validatedData.frequency);

		// Create the recurring transaction template
		const newTemplateResult = await db
			.insert(recurringTransaction)
			.values({
				userId: session.user.id,
				accountId: validatedData.accountId,
				name: validatedData.name,
				amount: validatedData.amount.toString(),
				type: validatedData.type,
				categoryId: validatedData.categoryId || null,
				frequency: validatedData.frequency,
				startDate: validatedData.startDate,
				endDate: validatedData.endDate || null,
				nextDueDate: nextDueDate,
				isActive: true,
				autoGenerate: validatedData.autoGenerate,
			})
			.returning();

		const newTemplate = Array.isArray(newTemplateResult) ? newTemplateResult[0] : newTemplateResult;

		return NextResponse.json(
			{
				success: true,
				message: `Recurring template '${newTemplate.name}' created successfully`,
				template: {
					id: newTemplate.id,
					name: newTemplate.name,
					accountId: newTemplate.accountId,
					amount: newTemplate.amount,
					type: newTemplate.type,
					categoryId: newTemplate.categoryId,
					frequency: newTemplate.frequency,
					startDate: newTemplate.startDate,
					endDate: newTemplate.endDate,
					nextDueDate: newTemplate.nextDueDate,
					isActive: newTemplate.isActive,
					autoGenerate: newTemplate.autoGenerate,
					createdAt: newTemplate.createdAt.toISOString(),
					updatedAt: newTemplate.updatedAt.toISOString(),
				},
			},
			{ status: 201 }
		);
	} catch (error) {
		if (error instanceof ZodError) {
			return NextResponse.json(
				{
					error: 'Validation Error',
					message: 'Please check your template information and try again.',
					details: error.issues.map((err) => ({
						field: err.path.join('.'),
						message: err.message,
					})),
				},
				{ status: 400 }
			);
		}

		console.error('Recurring transaction creation error:', error);
		return NextResponse.json(
			{
				error: 'Server Error',
				message: 'Something went wrong. Please try again or contact support.',
			},
			{ status: 500 }
		);
	}
}

// GET /api/transactions/recurring - List user recurring transaction templates
export async function GET(request: NextRequest) {
	try {
		const session = await auth.api.getSession({ headers: request.headers });

		if (!session || !session.user) {
			return NextResponse.json(
				{ error: 'Unauthorized', message: 'Please log in to continue' },
				{ status: 401 }
			);
		}

		const { searchParams } = new URL(request.url);
		const includeInactive = searchParams.get('includeInactive') === 'true';
		const upcomingOnly = searchParams.get('upcomingOnly') === 'true';

		// Build query conditions
		const whereConditions = [eq(recurringTransaction.userId, session.user.id)];
		
		if (!includeInactive) {
			whereConditions.push(eq(recurringTransaction.isActive, true));
		}

		if (upcomingOnly) {
			whereConditions.push(gte(recurringTransaction.nextDueDate, new Date()));
		}

		// Query recurring transactions with account information
		const templates = await db
			.select({
				id: recurringTransaction.id,
				name: recurringTransaction.name,
				accountId: recurringTransaction.accountId,
				accountName: financialAccount.name,
				amount: recurringTransaction.amount,
				type: recurringTransaction.type,
				categoryId: recurringTransaction.categoryId,
				frequency: recurringTransaction.frequency,
				startDate: recurringTransaction.startDate,
				endDate: recurringTransaction.endDate,
				nextDueDate: recurringTransaction.nextDueDate,
				isActive: recurringTransaction.isActive,
				autoGenerate: recurringTransaction.autoGenerate,
				createdAt: recurringTransaction.createdAt,
				updatedAt: recurringTransaction.updatedAt,
			})
			.from(recurringTransaction)
			.innerJoin(financialAccount, eq(recurringTransaction.accountId, financialAccount.id))
			.where(and(...whereConditions))
			.orderBy(desc(recurringTransaction.nextDueDate));

		return NextResponse.json({
			success: true,
			templates: templates.map(template => ({
				...template,
				createdAt: template.createdAt.toISOString(),
				updatedAt: template.updatedAt.toISOString(),
				startDate: template.startDate.toISOString(),
				endDate: template.endDate?.toISOString() || null,
				nextDueDate: template.nextDueDate.toISOString(),
			})),
			totalTemplates: templates.length
		});
	} catch (error) {
		console.error('Recurring templates listing error:', error);
		return NextResponse.json(
			{
				error: 'Server Error',
				message: 'Unable to load recurring templates. Please try again.',
			},
			{ status: 500 }
		);
	}
}

// Helper function to calculate next due date
function calculateNextDueDate(startDate: Date, frequency: string): Date {
	const now = new Date();
	let nextDate = new Date(startDate);

	// If start date is in the past, calculate the next occurrence
	if (nextDate <= now) {
		switch (frequency) {
			case 'DAILY':
				while (nextDate <= now) {
					nextDate = addDays(nextDate, 1);
				}
				break;
			case 'WEEKLY':
				while (nextDate <= now) {
					nextDate = addWeeks(nextDate, 1);
				}
				break;
			case 'BIWEEKLY':
				while (nextDate <= now) {
					nextDate = addWeeks(nextDate, 2);
				}
				break;
			case 'MONTHLY':
				while (nextDate <= now) {
					nextDate = addMonths(nextDate, 1);
				}
				break;
			case 'BIMONTHLY':
				while (nextDate <= now) {
					nextDate = addMonths(nextDate, 2);
				}
				break;
			case 'QUARTERLY':
				while (nextDate <= now) {
					nextDate = addQuarters(nextDate, 1);
				}
				break;
			case 'SEMIANNUALLY':
				while (nextDate <= now) {
					nextDate = addMonths(nextDate, 6);
				}
				break;
			case 'ANNUALLY':
				while (nextDate <= now) {
					nextDate = addYears(nextDate, 1);
				}
				break;
		}
	}

	return nextDate;
}