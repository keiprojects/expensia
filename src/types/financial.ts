// Financial account types (aligned with story requirements)
export type AccountType = 'REGULAR' | 'CASH' | 'SAVINGS' | 'CREDIT' | 'DEBT';

// Transaction types
export type TransactionType = 'credit' | 'debit';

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