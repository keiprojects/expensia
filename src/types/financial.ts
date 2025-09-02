// Financial account types (aligned with story requirements)
export type AccountType = 'REGULAR' | 'CASH' | 'SAVINGS' | 'CREDIT' | 'DEBT';

// Transaction types
export type TransactionType = 'credit' | 'debit';
export type TransactionEntryType = 'INCOME' | 'EXPENSE' | 'TRANSFER';
export type RecurrenceFrequency = 'DAILY' | 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY' | 'BIMONTHLY' | 'QUARTERLY' | 'SEMIANNUALLY' | 'ANNUALLY';

// Account balance information
export interface AccountBalance {
  accountId: string;
  currentBalance: string;
  availableBalance: string | null;
  lastCalculated: Date;
  version: number;
}

// Balance history entry
export interface BalanceHistoryEntry {
  id: string;
  accountId: string;
  transactionId: string | null;
  previousBalance: string;
  newBalance: string;
  changeAmount: string;
  changeType: TransactionType;
  calculatedAt: Date;
}

// Financial account
export interface FinancialAccount {
  id: string;
  name: string;
  type: AccountType;
  initialBalance: string;
  description: string | null;
  includeInNetWorth: boolean;
  userId: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Transaction
export interface Transaction {
  id: string;
  accountId: string;
  amount: string;
  type: TransactionType;
  description: string;
  category: string | null;
  date: Date;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

// Balance calculation result
export interface BalanceCalculationResult {
  currentBalance: string;
  availableBalance: string | null;
  lastCalculated: Date;
}

// Transaction processing result
export interface TransactionProcessingResult {
  transactionId: string;
  newBalance: string;
  previousBalance: string;
}

// Balance validation result
export interface BalanceValidationResult {
  isValid: boolean;
  errors: string[];
  accountsChecked: number;
}

// Account creation/update request types
export interface CreateAccountRequest {
  name: string;
  type: AccountType;
  initialBalance: number;
  description?: string;
  includeInNetWorth: boolean;
}

export interface UpdateAccountRequest {
  name: string;
  description?: string;
  includeInNetWorth: boolean;
}

// API response types
export interface AccountResponse {
  id: string;
  name: string;
  type: AccountType;
  balance: string;
  initialBalance: string;
  description: string | null;
  isActive: boolean;
  includeInNetWorth: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AccountListResponse {
  success: boolean;
  accounts: Record<AccountType, AccountResponse[]>;
  totalAccounts: number;
}

export interface SingleAccountResponse {
  success: boolean;
  account: AccountResponse;
  message?: string;
}

// Account type visual information
export interface AccountTypeInfo {
  icon: string;
  color: string;
  theme: string;
  description: string;
}

// Balance perspective types
export type BalancePerspective = 'assets' | 'liabilities' | 'netWorth' | 'all';

export interface BalanceSummary {
  perspective: BalancePerspective;
  accounts: Array<{
    accountId: string;
    name: string;
    type: AccountType;
    balance: number;
    includeInNetWorth: boolean;
  }>;
  totals: {
    assets: number;
    liabilities: number;
    netWorth: number;
  };
  accountCount: number;
}

// Dashboard-specific types for Story 1.3
export interface DashboardSummaryResponse {
  totalBalance: number;
  balanceByType: Record<AccountType, number>;
  accountSummaries: AccountSummary[];
  recentActivity: RecentTransaction[];
  perspective: 'netWorth' | 'liquidAssets' | 'debtFree';
  balanceVisibility: boolean;
}

export interface AccountSummary {
  id: string;
  name: string;
  type: AccountType;
  currentBalance: number;
  lastTransactionDate: Date | null;
  isActive: boolean;
  includeInNetWorth: boolean;
}

export interface RecentTransaction {
  id: string;
  date: Date;
  description: string;
  accountName: string;
  accountId: string;
  amount: number;
  type: 'INCOME' | 'EXPENSE' | 'TRANSFER';
  category: string | null;
}

export interface BalancePerspectiveConfig {
  type: 'netWorth' | 'liquidAssets' | 'debtFree';
  label: string;
  description: string;
  includeAccountTypes: AccountType[];
}

// Transaction Entry System Types (Story 2.1)
export interface TransactionEntryRequest {
  accountId: string;
  amount: number;
  type: TransactionEntryType;
  description: string;
  categoryId?: string;
  date: Date;
  notes?: string;
}

export interface TransactionEntryResponse {
  id: string;
  accountId: string;
  amount: string;
  type: TransactionEntryType;
  description: string;
  categoryId?: string;
  date: Date;
  notes?: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  balanceImpact: {
    previousBalance: string;
    newBalance: string;
    changeAmount: string;
  };
}

// Category System Types
export interface Category {
  id: string;
  userId?: string;
  name: string;
  parentId?: string;
  color?: string;
  isSystem: boolean;
  isActive: boolean;
  transactionCount: number;
  createdAt: Date;
  updatedAt: Date;
  level?: number; // For flattened hierarchical display
}

export interface CategoryHierarchy {
  id: string;
  name: string;
  color?: string;
  level: number;
  path: string[];
  children?: CategoryHierarchy[];
}

// Recurring Transaction Types
export interface RecurringTransaction {
  id: string;
  userId: string;
  accountId: string;
  name: string;
  amount: number;
  type: TransactionEntryType;
  categoryId?: string;
  frequency: RecurrenceFrequency;
  startDate: Date;
  endDate?: Date;
  nextDueDate: Date;
  isActive: boolean;
  autoGenerate: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface RecurringTemplateRequest {
  accountId: string;
  name: string;
  amount: number;
  type: TransactionEntryType;
  categoryId?: string;
  frequency: RecurrenceFrequency;
  startDate: Date;
  endDate?: Date;
  autoGenerate: boolean;
}

// Balance Preview Types
export interface BalancePreview {
  accountId: string;
  accountName: string;
  currentBalance: string;
  projectedBalance: string;
  changeAmount: string;
  changeType: 'increase' | 'decrease';
  netWorthImpact: string;
}

// Form Draft Types
export interface TransactionDraft {
  id: string;
  accountId?: string;
  amount?: number;
  type?: TransactionEntryType;
  description?: string;
  categoryId?: string;
  date?: Date;
  notes?: string;
  lastSaved: Date;
}