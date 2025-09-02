import { Metadata } from 'next';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { TransactionEntryForm } from '@/components/financial/transaction-entry-form';
import { ArrowLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'New Transaction - Expensia',
  description: 'Create a new financial transaction',
};

export default function NewTransactionPage() {
  return (
    <div className="flex-1 space-y-6 p-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/transactions">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Transactions
          </Link>
        </Button>
      </div>

      <div className="max-w-2xl">
        <div className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight">New Transaction</h1>
          <p className="text-muted-foreground">
            Add a new transaction to track your income or expenses
          </p>
        </div>

        <TransactionEntryForm />
      </div>
    </div>
  );
}