/**
 * Financial constants and configurations
 */

import { AccountType } from '@/types/financial';

export const ACCOUNT_TYPE_CONFIG = {
  REGULAR: {
    label: 'Regular',
    description: 'Standard checking or current account',
    icon: 'Wallet',
    color: 'blue',
  },
  CASH: {
    label: 'Cash',
    description: 'Physical cash on hand',
    icon: 'Banknote',
    color: 'green',
  },
  SAVINGS: {
    label: 'Savings',
    description: 'Interest-bearing savings account',
    icon: 'PiggyBank',
    color: 'purple',
  },
  CREDIT: {
    label: 'Credit',
    description: 'Credit card or line of credit',
    icon: 'CreditCard',
    color: 'orange',
  },
  DEBT: {
    label: 'Debt',
    description: 'Loans, mortgages, and liabilities',
    icon: 'Receipt',
    color: 'red',
  },
} as const satisfies Record<AccountType, {
  label: string;
  description: string;
  icon: string;
  color: string;
}>;

export const TRANSACTION_TYPES = {
  INCOME: {
    label: 'Income',
    description: 'Money received',
    icon: 'TrendingUp',
    color: 'green',
  },
  EXPENSE: {
    label: 'Expense',
    description: 'Money spent',
    icon: 'TrendingDown',
    color: 'red',
  },
  TRANSFER: {
    label: 'Transfer',
    description: 'Money moved between accounts',
    icon: 'ArrowLeftRight',
    color: 'blue',
  },
} as const;

export const BALANCE_PERSPECTIVES = {
  netWorth: {
    label: 'Net Worth',
    description: 'Total assets minus liabilities',
    includeAssets: true,
    includeDebt: true,
  },
  liquidAssets: {
    label: 'Liquid Assets',
    description: 'Easily accessible funds',
    includeAssets: true,
    includeDebt: false,
  },
  debtFree: {
    label: 'Debt-Free',
    description: 'Assets without debt consideration',
    includeAssets: true,
    includeDebt: false,
  },
} as const;

export const CURRENCY_CONFIG = {
  default: {
    code: 'PHP',
    symbol: '₱',
    locale: 'en-PH',
    name: 'Philippine Peso',
  },
  supported: [
    { code: 'PHP', symbol: '₱', locale: 'en-PH', name: 'Philippine Peso' },
    { code: 'USD', symbol: '$', locale: 'en-US', name: 'US Dollar' },
    { code: 'EUR', symbol: '€', locale: 'en-EU', name: 'Euro' },
  ],
} as const;

export const VALIDATION_RULES = {
  account: {
    nameMinLength: 1,
    nameMaxLength: 100,
    descriptionMaxLength: 500,
    balanceMin: -999999999.99,
    balanceMax: 999999999.99,
  },
  transaction: {
    amountMin: 0.01,
    amountMax: 999999999.99,
    descriptionMaxLength: 500,
    categoryMaxLength: 100,
  },
} as const;