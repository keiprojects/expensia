import { Suspense } from 'react';
import { Metadata } from 'next';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Repeat } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Transactions - Expensia',
  description: 'Manage your financial transactions',
};

export default function TransactionsPage() {
  return (
    <div className="flex-1 space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
          <p className="text-muted-foreground">
            Track and manage your financial transactions
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild>
            <a href="/dashboard/transactions/recurring">
              <Repeat className="mr-2 h-4 w-4" />
              Recurring Templates
            </a>
          </Button>
          <Button asChild>
            <a href="/dashboard/transactions/new">
              <Plus className="mr-2 h-4 w-4" />
              New Transaction
            </a>
          </Button>
        </div>
      </div>

      <div className="grid gap-6">
        {/* Transaction List */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<div className="p-8 text-center text-muted-foreground">Loading transactions...</div>}>
              {/* TODO: Add TransactionList component */}
              <div className="p-8 text-center text-muted-foreground">
                <p>No transactions found.</p>
                <p className="text-sm mt-2">
                  <a href="/dashboard/transactions/new" className="text-primary hover:underline">
                    Create your first transaction
                  </a>
                </p>
              </div>
            </Suspense>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}