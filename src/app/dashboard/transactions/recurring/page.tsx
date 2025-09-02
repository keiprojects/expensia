import { Suspense } from 'react';
import { Metadata } from 'next';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, ArrowLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Recurring Templates - Expensia',
  description: 'Manage your recurring transaction templates',
};

export default function RecurringTransactionsPage() {
  return (
    <div className="flex-1 space-y-6 p-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/transactions">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Transactions
          </Link>
        </Button>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Recurring Templates</h1>
          <p className="text-muted-foreground">
            Manage templates for recurring transactions
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild>
            <Link href="/dashboard/transactions/recurring/new">
              <Plus className="mr-2 h-4 w-4" />
              New Template
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6">
        {/* Template List */}
        <Card>
          <CardHeader>
            <CardTitle>Your Templates</CardTitle>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<div className="p-8 text-center text-muted-foreground">Loading templates...</div>}>
              {/* TODO: Add RecurringTemplateList component */}
              <div className="p-8 text-center text-muted-foreground">
                <p>No recurring templates found.</p>
                <p className="text-sm mt-2">
                  <Link href="/dashboard/transactions/recurring/new" className="text-primary hover:underline">
                    Create your first recurring template
                  </Link>
                </p>
              </div>
            </Suspense>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}