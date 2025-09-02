import { db } from '@/db';
import { category } from '@/db/schema';
import { eq } from 'drizzle-orm';

const DEFAULT_CATEGORIES = [
  // Income Categories
  {
    name: 'Income',
    color: '#10B981',
    children: [
      { name: 'Salary', color: '#10B981' },
      { name: 'Freelance', color: '#10B981' },
      { name: 'Investment Returns', color: '#10B981' },
      { name: 'Rental Income', color: '#10B981' },
      { name: 'Business Income', color: '#10B981' },
      { name: 'Other Income', color: '#10B981' }
    ]
  },
  
  // Expense Categories
  {
    name: 'Food & Dining',
    color: '#EF4444',
    children: [
      { name: 'Groceries', color: '#EF4444' },
      { name: 'Restaurants', color: '#EF4444' },
      { name: 'Coffee & Tea', color: '#EF4444' },
      { name: 'Fast Food', color: '#EF4444' },
      { name: 'Alcohol & Bars', color: '#EF4444' }
    ]
  },
  
  {
    name: 'Transportation',
    color: '#F59E0B',
    children: [
      { name: 'Gas & Fuel', color: '#F59E0B' },
      { name: 'Parking', color: '#F59E0B' },
      { name: 'Public Transit', color: '#F59E0B' },
      { name: 'Taxi & Rideshare', color: '#F59E0B' },
      { name: 'Car Maintenance', color: '#F59E0B' },
      { name: 'Car Insurance', color: '#F59E0B' }
    ]
  },
  
  {
    name: 'Shopping',
    color: '#8B5CF6',
    children: [
      { name: 'Clothing', color: '#8B5CF6' },
      { name: 'Electronics', color: '#8B5CF6' },
      { name: 'Home & Garden', color: '#8B5CF6' },
      { name: 'Personal Care', color: '#8B5CF6' },
      { name: 'Gifts', color: '#8B5CF6' },
      { name: 'Books', color: '#8B5CF6' }
    ]
  },
  
  {
    name: 'Housing',
    color: '#DC2626',
    children: [
      { name: 'Rent', color: '#DC2626' },
      { name: 'Mortgage', color: '#DC2626' },
      { name: 'Utilities', color: '#DC2626' },
      { name: 'Internet', color: '#DC2626' },
      { name: 'Phone', color: '#DC2626' },
      { name: 'Home Insurance', color: '#DC2626' },
      { name: 'Property Tax', color: '#DC2626' }
    ]
  },
  
  {
    name: 'Healthcare',
    color: '#059669',
    children: [
      { name: 'Doctor Visits', color: '#059669' },
      { name: 'Medications', color: '#059669' },
      { name: 'Dental Care', color: '#059669' },
      { name: 'Vision Care', color: '#059669' },
      { name: 'Health Insurance', color: '#059669' },
      { name: 'Medical Supplies', color: '#059669' }
    ]
  },
  
  {
    name: 'Entertainment',
    color: '#7C3AED',
    children: [
      { name: 'Movies & Theater', color: '#7C3AED' },
      { name: 'Streaming Services', color: '#7C3AED' },
      { name: 'Games', color: '#7C3AED' },
      { name: 'Hobbies', color: '#7C3AED' },
      { name: 'Sports & Recreation', color: '#7C3AED' },
      { name: 'Travel', color: '#7C3AED' }
    ]
  },
  
  {
    name: 'Education',
    color: '#2563EB',
    children: [
      { name: 'Tuition', color: '#2563EB' },
      { name: 'Student Loans', color: '#2563EB' },
      { name: 'Books & Supplies', color: '#2563EB' },
      { name: 'Online Courses', color: '#2563EB' },
      { name: 'Conferences', color: '#2563EB' }
    ]
  },
  
  {
    name: 'Financial',
    color: '#6366F1',
    children: [
      { name: 'Bank Fees', color: '#6366F1' },
      { name: 'Investment Fees', color: '#6366F1' },
      { name: 'Credit Card Fees', color: '#6366F1' },
      { name: 'Interest Payments', color: '#6366F1' },
      { name: 'Insurance', color: '#6366F1' },
      { name: 'Taxes', color: '#6366F1' }
    ]
  },
  
  {
    name: 'Business',
    color: '#059669',
    children: [
      { name: 'Office Supplies', color: '#059669' },
      { name: 'Software & Tools', color: '#059669' },
      { name: 'Marketing', color: '#059669' },
      { name: 'Professional Services', color: '#059669' },
      { name: 'Business Travel', color: '#059669' },
      { name: 'Equipment', color: '#059669' }
    ]
  },
  
  // Uncategorized
  {
    name: 'Uncategorized',
    color: '#6B7280',
    children: []
  }
];

export async function seedCategories() {
  try {
    console.log('🌱 Seeding default categories...');
    
    // Check if categories already exist
    const existingCategories = await db
      .select()
      .from(category)
      .where(eq(category.isSystem, true))
      .limit(1);
    
    if (existingCategories.length > 0) {
      console.log('⚠️  System categories already exist, skipping seed');
      return;
    }
    
    let totalInserted = 0;
    
    for (const parentCat of DEFAULT_CATEGORIES) {
      // Insert parent category
      const [parent] = await db
        .insert(category)
        .values({
          name: parentCat.name,
          color: parentCat.color,
          isSystem: true,
          isActive: true,
          transactionCount: 0,
        })
        .returning();
      
      totalInserted++;
      console.log(`  ✅ Created parent category: ${parent.name}`);
      
      // Insert child categories
      for (const childCat of parentCat.children) {
        await db
          .insert(category)
          .values({
            name: childCat.name,
            parentId: parent.id,
            color: childCat.color,
            isSystem: true,
            isActive: true,
            transactionCount: 0,
          });
        
        totalInserted++;
        console.log(`    ✅ Created child category: ${childCat.name}`);
      }
    }
    
    console.log(`🎉 Successfully seeded ${totalInserted} system categories`);
    
  } catch (error) {
    console.error('❌ Error seeding categories:', error);
    throw error;
  }
}

// Function to run seed manually
if (require.main === module) {
  seedCategories()
    .then(() => {
      console.log('Category seeding completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Category seeding failed:', error);
      process.exit(1);
    });
}