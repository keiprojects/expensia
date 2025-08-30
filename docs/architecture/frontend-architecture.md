# Frontend Architecture

## Component Organization
```
src/
├── components/           # Reusable UI components (shadcn/ui based)
│   ├── ui/              # Raw shadcn/ui components
│   ├── financial/       # Financial-specific components
│   ├── forms/           # Form components
│   ├── recurring/       # Recurring transaction components
│   ├── navigation/      # Navigation components
│   └── layout/          # Layout components
├── app/                 # Next.js App Router pages
├── hooks/              # Custom React hooks
├── lib/                # Utilities and configurations
└── types/              # Shared TypeScript interfaces
```

## State Management Architecture
```typescript
// Global app state using React Context + useReducer
interface AppState {
  user: {
    profile: User | null;
    preferences: UserPreferences;
    isLoading: boolean;
  };
  accounts: {
    accounts: Account[];
    selectedAccount: Account | null;
    balancePerspective: 'netWorth' | 'liquidAssets' | 'debtFree';
    isLoading: boolean;
  };
  transactions: {
    transactions: Transaction[];
    filters: TransactionFilters;
    pagination: PaginationState;
    isLoading: boolean;
  };
  recurring: {
    templates: RecurringTransaction[];
    dueTemplates: RecurringTransaction[];
    isLoading: boolean;
  };
}
```
