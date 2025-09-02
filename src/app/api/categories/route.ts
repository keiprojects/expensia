import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { category } from '@/db/schema';
import { categorySchema } from '@/lib/validation';
import { eq, and, or } from 'drizzle-orm';
import { ZodError } from 'zod';

// GET /api/categories - List categories (system + user)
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
		const hierarchical = searchParams.get('hierarchical') === 'true';

		// Get both system categories and user categories
		const categories = await db
			.select()
			.from(category)
			.where(
				and(
					eq(category.isActive, true),
					or(
						eq(category.isSystem, true),
						eq(category.userId, session.user.id)
					)
				)
			)
			.orderBy(category.name);

		if (hierarchical) {
			// Build hierarchical structure
			const categoryMap = new Map();
			const rootCategories: Array<typeof categories[0] & { children: Array<typeof categories[0]> }> = [];

			// First pass: create all categories and map them
			categories.forEach(cat => {
				categoryMap.set(cat.id, {
					...cat,
					children: []
				});
			});

			// Second pass: build hierarchy
			categories.forEach(cat => {
				const categoryWithChildren = categoryMap.get(cat.id);
				if (cat.parentId) {
					const parent = categoryMap.get(cat.parentId);
					if (parent) {
						parent.children.push(categoryWithChildren);
					}
				} else {
					rootCategories.push(categoryWithChildren);
				}
			});

			return NextResponse.json({
				success: true,
				categories: rootCategories,
				totalCategories: categories.length
			});
		}

		return NextResponse.json({
			success: true,
			categories: categories.map(cat => ({
				id: cat.id,
				name: cat.name,
				parentId: cat.parentId,
				color: cat.color,
				isSystem: cat.isSystem,
				transactionCount: cat.transactionCount,
			})),
			totalCategories: categories.length
		});
	} catch (error) {
		console.error('Categories listing error:', error);
		return NextResponse.json(
			{
				error: 'Server Error',
				message: 'Unable to load categories. Please try again.',
			},
			{ status: 500 }
		);
	}
}

// POST /api/categories - Create new category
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
		const validatedData = categorySchema.parse(body);

		// Check for duplicate category name (case-insensitive)
		const existingCategory = await db
			.select()
			.from(category)
			.where(
				and(
					eq(category.userId, session.user.id),
					eq(category.name, validatedData.name),
					eq(category.isActive, true)
				)
			)
			.limit(1);

		if (existingCategory.length > 0) {
			return NextResponse.json(
				{
					error: 'Duplicate Name',
					message: `You already have a category named '${validatedData.name}'. Please choose a different name.`,
				},
				{ status: 400 }
			);
		}

		// Verify parent category exists and belongs to user (if specified)
		if (validatedData.parentId) {
			const parentCategory = await db
				.select()
				.from(category)
				.where(
					and(
						eq(category.id, validatedData.parentId),
						or(
							eq(category.userId, session.user.id),
							eq(category.isSystem, true)
						),
						eq(category.isActive, true)
					)
				)
				.limit(1);

			if (parentCategory.length === 0) {
				return NextResponse.json(
					{
						error: 'Invalid Parent',
						message: 'The selected parent category was not found.',
					},
					{ status: 400 }
				);
			}
		}

		// Create the category
		const newCategoryResult = await db
			.insert(category)
			.values({
				userId: session.user.id,
				name: validatedData.name,
				parentId: validatedData.parentId || null,
				color: validatedData.color || null,
				isSystem: false,
				isActive: true,
				transactionCount: 0,
			})
			.returning();

		const newCategory = Array.isArray(newCategoryResult) ? newCategoryResult[0] : newCategoryResult;

		return NextResponse.json(
			{
				success: true,
				message: `Category '${newCategory.name}' created successfully`,
				category: {
					id: newCategory.id,
					name: newCategory.name,
					parentId: newCategory.parentId,
					color: newCategory.color,
					isSystem: newCategory.isSystem,
					transactionCount: newCategory.transactionCount,
					createdAt: newCategory.createdAt.toISOString(),
					updatedAt: newCategory.updatedAt.toISOString(),
				},
			},
			{ status: 201 }
		);
	} catch (error) {
		if (error instanceof ZodError) {
			return NextResponse.json(
				{
					error: 'Validation Error',
					message: 'Please check your category information and try again.',
					details: error.issues.map((err) => ({
						field: err.path.join('.'),
						message: err.message,
					})),
				},
				{ status: 400 }
			);
		}

		console.error('Category creation error:', error);
		return NextResponse.json(
			{
				error: 'Server Error',
				message: 'Something went wrong. Please try again or contact support.',
			},
			{ status: 500 }
		);
	}
}