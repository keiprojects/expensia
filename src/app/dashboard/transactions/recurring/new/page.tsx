import { Metadata } from 'next';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { RecurringTransactionForm } from '@/components/financial/recurring-transaction-form';
import { ArrowLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'New Recurring Template - Expensia',
  description: 'Create a new recurring transaction template',
};

export default function NewRecurringTemplatePage() {
  return (
    <div className="flex-1 space-y-6 p-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/transactions/recurring">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Templates
          </Link>
        </Button>
      </div>

      <div className="max-w-2xl">
        <div className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight">New Recurring Template</h1>
          <p className="text-muted-foreground">
            Create a template for transactions that happen regularly
          </p>
        </div>

        <RecurringTransactionForm />
      </div>
    </div>
  );
}