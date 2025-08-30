# Data Models

## User

**Purpose:** Represents authenticated users with complete control over their financial data and privacy settings.

**Key Attributes:**
- id: string (UUID) - Primary identifier
- email: string - Unique login credential and communication channel
- emailVerified: boolean - Verification status for security
- name: string (optional) - Display name for personalization
- createdAt: Date - Account creation timestamp
- updatedAt: Date - Last profile modification
- preferences: UserPreferences - UI and calculation settings

### TypeScript Interface
```typescript
interface User {
  id: string;
  email: string;
  emailVerified: boolean;
  name?: string;
  createdAt: Date;
  updatedAt: Date;
  preferences: UserPreferences;
}

interface UserPreferences {
  currency: string; // Default: "USD"
  defaultView: "netWorth" | "liquidAssets" | "debtFree";
  theme: "light" | "dark" | "system";
  balanceVisibility: boolean;
}
```

### Relationships
- Has many Accounts (one-to-many)
- Has many Transactions through Accounts
- Has many Categories (one-to-many)

## Account

**Purpose:** Represents individual financial accounts across five types (Regular, Cash, Savings, Credit, Debt) with unlimited instances per type for comprehensive financial organization.

**Key Attributes:**
- id: string (UUID) - Primary identifier
- userId: string - Owner reference
- name: string - User-defined account name
- type: AccountType - One of five supported types
- balance: number - Current calculated balance (precision decimal)
- initialBalance: number - Starting balance when created
- description: string (optional) - User notes about account purpose
- isActive: boolean - Soft delete flag for historical preservation
- includeInNetWorth: boolean - Balance calculation inclusion control
- createdAt: Date - Account creation timestamp
- updatedAt: Date - Last balance or settings modification

### TypeScript Interface
```typescript
type AccountType = "REGULAR" | "CASH" | "SAVINGS" | "CREDIT" | "DEBT";

interface Account {
  id: string;
  userId: string;
  name: string;
  type: AccountType;
  balance: number;
  initialBalance: number;
  description?: string;
  isActive: boolean;
  includeInNetWorth: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

### Relationships
- Belongs to User (many-to-one)
- Has many Transactions (one-to-many)
- Has many TransferPairs as source or destination

## Transaction

**Purpose:** Core financial records capturing all money movements with hierarchical categorization, supporting both individual transactions and inter-account transfers with complete audit trails.

**Key Attributes:**
- id: string (UUID) - Primary identifier
- accountId: string - Account reference
- type: TransactionType - Income, expense, or transfer
- amount: number - Transaction amount (always positive, precision decimal)
- description: string - Transaction description or notes
- categoryId: string (optional) - Category classification
- date: Date - Transaction date (user-specified)
- transferPairId: string (optional) - Links transfer transactions
- recurringTransactionId: string (optional) - Links to originating recurring template
- isRecurring: boolean - Identifies auto-generated transactions
- createdAt: Date - Entry timestamp
- updatedAt: Date - Last modification timestamp

### TypeScript Interface
```typescript
type TransactionType = "INCOME" | "EXPENSE" | "TRANSFER";

interface Transaction {
  id: string;
  accountId: string;
  type: TransactionType;
  amount: number;
  description: string;
  categoryId?: string;
  date: Date;
  transferPairId?: string;
  recurringTransactionId?: string;
  isRecurring: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

### Relationships
- Belongs to Account (many-to-one)
- Belongs to Category (many-to-one, optional)
- Belongs to TransferPair (many-to-one, optional for transfers)

## Category

**Purpose:** Hierarchical classification system for transactions enabling detailed expense analysis without complexity overhead, supporting unlimited depth and user customization.

**Key Attributes:**
- id: string (UUID) - Primary identifier
- userId: string (optional) - Owner reference for custom categories
- name: string - Category display name
- parentId: string (optional) - Parent category for hierarchy
- color: string (optional) - Visual identification color
- isSystem: boolean - Distinguishes default vs user-created categories
- isActive: boolean - Soft delete while preserving transaction history
- transactionCount: number - Usage statistics for management

### TypeScript Interface
```typescript
interface Category {
  id: string;
  userId?: string; // null for system categories
  name: string;
  parentId?: string;
  color?: string;
  isSystem: boolean;
  isActive: boolean;
  transactionCount: number;
  createdAt: Date;
  updatedAt: Date;
}
```

### Relationships
- Belongs to User (many-to-one, optional for system categories)
- Has many Transactions (one-to-many)
- Has many child Categories (self-referential)
- Belongs to parent Category (self-referential)

## RecurringTransaction

**Purpose:** Template for automatically generating recurring transactions (salary, rent, subscriptions) with flexible scheduling and lifecycle management.

**Key Attributes:**
- id: string (UUID) - Primary identifier
- userId: string - Owner reference  
- accountId: string - Target account reference
- name: string - Recurring transaction name/description
- amount: number - Transaction amount (precision decimal)
- type: TransactionType - Income or expense (transfers handled separately)
- categoryId: string (optional) - Default category for generated transactions
- frequency: RecurrenceFrequency - How often to generate transactions
- startDate: Date - First occurrence date
- endDate: Date (optional) - Last occurrence date (null = indefinite)
- nextDueDate: Date - Next scheduled generation date
- isActive: boolean - Enable/disable recurring generation
- autoGenerate: boolean - Generate automatically vs manual approval
- createdAt: Date - Template creation timestamp
- updatedAt: Date - Last modification timestamp

### TypeScript Interface
```typescript
type RecurrenceFrequency = 
  | "DAILY" 
  | "WEEKLY" 
  | "BIWEEKLY" 
  | "MONTHLY" 
  | "BIMONTHLY" 
  | "QUARTERLY" 
  | "SEMIANNUALLY" 
  | "ANNUALLY";

interface RecurringTransaction {
  id: string;
  userId: string;
  accountId: string;
  name: string;
  amount: number;
  type: TransactionType;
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
```

### Relationships
- Belongs to User (many-to-one)
- Belongs to Account (many-to-one)
- Belongs to Category (many-to-one, optional)
- Generates many Transactions (one-to-many)

## TransferPair

**Purpose:** Links inter-account transfer transactions to maintain audit trails and enable proper balance reconciliation across accounts.

**Key Attributes:**
- id: string (UUID) - Primary identifier
- fromAccountId: string - Source account reference
- toAccountId: string - Destination account reference
- amount: number - Transfer amount (precision decimal)
- description: string - Transfer purpose or notes
- date: Date - Transfer execution date
- createdAt: Date - Record creation timestamp

### TypeScript Interface
```typescript
interface TransferPair {
  id: string;
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  description: string;
  date: Date;
  createdAt: Date;
}
```

### Relationships
- References two Accounts (from/to)
- Has exactly two Transactions (source debit, destination credit)
