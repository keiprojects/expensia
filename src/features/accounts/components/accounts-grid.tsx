import { FinancialAccount } from '@/types/financial';
import { AccountCard } from './account-card';
import { LoadingSpinner } from '@/components/common/loading-spinner';
import { ErrorMessage } from '@/components/common/error-message';

interface AccountsGridProps {
  accounts: FinancialAccount[];
  balances?: Record<string, number>;
  isLoading?: boolean;
  error?: string | null;
  onEdit?: (account: FinancialAccount) => void;
  onDeactivate?: (account: FinancialAccount) => void;
  onRetry?: () => void;
  className?: string;
}

export function AccountsGrid({
  accounts,
  balances,
  isLoading,
  error,
  onEdit,
  onDeactivate,
  onRetry,
  className,
}: AccountsGridProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorMessage 
        message={error} 
        onRetry={onRetry}
        variant="card"
      />
    );
  }

  if (!accounts?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-muted-foreground mb-4">No accounts found</p>
        <p className="text-sm text-muted-foreground">
          Create your first account to get started with expense tracking.
        </p>
      </div>
    );
  }

  return (
    <div className={`grid gap-4 md:grid-cols-2 lg:grid-cols-3 ${className || ''}`}>
      {accounts.map((account) => (
        <AccountCard
          key={account.id}
          account={account}
          balance={balances?.[account.id]}
          onEdit={onEdit}
          onDeactivate={onDeactivate}
        />
      ))}
    </div>
  );
}