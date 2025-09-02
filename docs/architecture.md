# Expensia Fullstack Architecture Document

## Introduction

This document outlines the complete fullstack architecture for **Expensia**, including backend systems, frontend implementation, and their integration. It serves as the single source of truth for AI-driven development, ensuring consistency across the entire technology stack.

This unified approach combines what would traditionally be separate backend and frontend architecture documents, streamlining the development process for modern fullstack applications where these concerns are increasingly intertwined.

### Starter Template or Existing Project

Based on my analysis of your PRD and technical assumptions, I see that **Expensia is a greenfield project** with specific technology preferences already outlined:

- **Next.js 15 with App Router** for optimal performance and developer experience
- **Neon PostgreSQL serverless database** with automated backups
- **Vercel deployment platform** with edge functions and CDN optimization
- **Better Auth** for secure user registration and session management
- **Resend integration** for transactional email services

**Decision:** N/A - Greenfield project with well-defined technology stack from PRD requirements.

### Change Log
| Date | Version | Description | Author |
|------|---------|-------------|--------|
| Aug 30, 2025 | 1.0 | Initial architecture creation from PRD and front-end spec | Winston (Architect) |

## High Level Architecture

### Technical Summary

Expensia employs a modern **Jamstack serverless architecture** deployed on Vercel with Next.js 15 App Router, delivering a privacy-first financial management platform through static generation and edge-optimized API routes. The frontend leverages React 18+ with TypeScript for type-safe financial calculations, while the backend utilizes serverless functions with Neon PostgreSQL for scalable data persistence and Better Auth for secure session management. Key integration points include **REST API routes with shared TypeScript interfaces** for type safety between frontend and backend, Drizzle ORM for type-safe database operations, and Resend for transactional emails, all orchestrated through a monorepo structure that ensures consistent data models across the entire stack. This architecture achieves the PRD's goals of complete data privacy (zero external API integrations), sub-2-second page loads, and enterprise-level reliability while maintaining the simplicity needed for rapid 6-month development cycles.

### Platform and Infrastructure Choice

**Platform:** Vercel (Frontend + API Routes) + Neon PostgreSQL (Database)
**Key Services:** Vercel Edge Functions, Neon Serverless Postgres, Resend Email API, Better Auth
**Deployment Host and Regions:** Vercel Global Edge Network (auto-optimized), Neon US-East primary with read replicas

### Repository Structure

**Structure:** Monorepo with Next.js App Router structure
**Monorepo Tool:** Built-in Next.js workspace (no external tool needed)
**Package Organization:** Feature-based organization with shared types and utilities

### High Level Architecture Diagram

```mermaid
graph TD
    A[User Browser] --> B[Vercel CDN/Edge]
    B --> C[Next.js App Router]
    C --> D[React Frontend]
    C --> E[API Routes /api]
    
    D --> F[Better Auth Client]
    D --> G[API Client Service Layer]
    
    E --> H[Better Auth Server]
    E --> I[REST API Controllers]
    E --> J[Drizzle ORM]
    
    F --> H
    G --> I
    
    J --> K[Neon PostgreSQL]
    H --> L[Resend Email API]
    
    M[GitHub Repository] --> N[Vercel CI/CD]
    N --> B
    
    subgraph "Vercel Infrastructure"
        B
        C
        D
        E
    end
    
    subgraph "External Services"
        K
        L
    end
```

### Architectural Patterns

- **Jamstack Architecture:** Static site generation with serverless APIs - _Rationale:_ Optimal performance and security for financial data while maintaining scalability
- **Component-Based UI:** Reusable React components with TypeScript - _Rationale:_ Maintainability and type safety across complex financial interfaces
- **Repository Pattern:** Abstract data access through Drizzle ORM - _Rationale:_ Enables testing and future database migration flexibility
- **REST API Pattern:** Traditional HTTP endpoints with shared TypeScript interfaces - _Rationale:_ Simple, well-understood approach with excellent tooling and debugging support
- **Service Layer Pattern:** Frontend API client abstraction - _Rationale:_ Centralized API communication with consistent error handling and type safety
- **Server Components Pattern:** Next.js App Router server-side rendering - _Rationale:_ Improved performance and SEO while reducing client-side JavaScript
- **Edge-First Computing:** Serverless functions with global distribution - _Rationale:_ Sub-2-second response times worldwide with automatic scaling

## Tech Stack

| Category | Technology | Version | Purpose | Rationale |
|----------|------------|---------|---------|-----------|
| Frontend Language | TypeScript | ^5 | Type-safe development across entire stack | Prevents financial calculation errors and provides excellent developer experience |
| Frontend Framework | Next.js | 15.5.2 | Full-stack React framework with App Router | Latest version with Turbopack for fastest development builds |
| Frontend Runtime | React | 19.1.0 | UI library with server components | Latest stable version with concurrent features |
| UI Component Library | shadcn/ui + Radix UI | Multiple Radix packages | Pre-built accessible components with shadcn/ui design system | Copy-paste components with full customization, built on Radix primitives for WCAG AA compliance |
| CSS Framework | Tailwind CSS | ^4 | Utility-first styling system | Latest version with modern CSS features, perfect integration with shadcn/ui |
| Component Utilities | class-variance-authority | ^0.7.1 | Component variant management for shadcn/ui | Type-safe component variants and styling composition |
| Utility Functions | clsx + tailwind-merge | ^2.1.1 + ^3.3.1 | Conditional classes and Tailwind conflict resolution | Essential for shadcn/ui component styling patterns |
| State Management | React Built-in | 19.1.0 (useState, useReducer, Context) | Native React state management | Sufficient for financial app complexity without external dependencies |
| Backend Language | TypeScript | ^5 | Type-safe server-side development | Consistent language across full stack |
| Backend Framework | Next.js API Routes | 15.5.2 | Serverless API endpoints | Integrated with frontend, zero configuration needed |
| API Style | REST | Native HTTP | Traditional HTTP endpoints with JSON | Simple, debuggable, well-understood approach |
| Database | Neon PostgreSQL | @neondatabase/serverless ^1.0.1 | Serverless PostgreSQL database | Auto-scaling, branching, and excellent developer experience |
| Database ORM | Drizzle ORM | ^0.44.5 | Type-safe database operations | Perfect TypeScript integration with excellent performance |
| Database Migrations | Drizzle Kit | ^0.31.4 | Database schema migrations | Integrated with Drizzle ORM for seamless schema management |
| Authentication | Better Auth | ^1.3.7 | Secure authentication and session management | Modern auth solution with excellent TypeScript support |
| Email Service | Resend | ^6.0.2 | Transactional email delivery | Developer-friendly API for verification emails |
| Validation | Zod | ^4.1.5 | Runtime type validation and parsing | Type-safe validation for API inputs and forms |
| Icons | Tabler Icons | ^3.34.1 | Comprehensive icon library | Consistent iconography with React components |
| Data Tables | TanStack Table | ^8.21.3 | Powerful table/grid component | Advanced sorting, filtering for transaction management |
| Charts | Recharts | 2.15.4 | React charting library | Financial data visualization and reporting |
| Drag & Drop | DND Kit | ^6.3.1 + utilities | Accessible drag and drop | Category management and UI customization |
| Theme Management | next-themes | ^0.4.6 | Dark/light mode support | User preference management |
| Notifications | Sonner | ^2.0.7 | Toast notifications | User feedback for financial operations |
| Mobile Drawer | Vaul | ^1.1.2 | Mobile-optimized drawer component | Enhanced mobile UX for financial forms and details |
| Build Tool | Next.js (Turbopack) | 15.5.2 | Fast Rust-based bundler | Fastest development builds and hot reloading |
| Linting | ESLint | ^9 | Code quality and consistency | Latest version with Next.js integration |
| Deployment | Vercel | N/A | Serverless deployment platform | Native Next.js integration and global CDN |
| CI/CD | Vercel | N/A | Automated deployment from Git | Zero-configuration continuous deployment |

## Data Models

### User

**Purpose:** Represents authenticated users with complete control over their financial data and privacy settings.

**Key Attributes:**
- id: string (UUID) - Primary identifier
- email: string - Unique login credential and communication channel
- emailVerified: boolean - Verification status for security
- name: string (optional) - Display name for personalization
- createdAt: Date - Account creation timestamp
- updatedAt: Date - Last profile modification
- preferences: UserPreferences - UI and calculation settings

#### TypeScript Interface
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

#### Relationships
- Has many Accounts (one-to-many)
- Has many Transactions through Accounts
- Has many Categories (one-to-many)

### Account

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

#### TypeScript Interface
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

#### Relationships
- Belongs to User (many-to-one)
- Has many Transactions (one-to-many)
- Has many TransferPairs as source or destination

### Transaction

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

#### TypeScript Interface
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

#### Relationships
- Belongs to Account (many-to-one)
- Belongs to Category (many-to-one, optional)
- Belongs to TransferPair (many-to-one, optional for transfers)

### Category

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

#### TypeScript Interface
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

#### Relationships
- Belongs to User (many-to-one, optional for system categories)
- Has many Transactions (one-to-many)
- Has many child Categories (self-referential)
- Belongs to parent Category (self-referential)

### RecurringTransaction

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

#### TypeScript Interface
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

#### Relationships
- Belongs to User (many-to-one)
- Belongs to Account (many-to-one)
- Belongs to Category (many-to-one, optional)
- Generates many Transactions (one-to-many)

### TransferPair

**Purpose:** Links inter-account transfer transactions to maintain audit trails and enable proper balance reconciliation across accounts.

**Key Attributes:**
- id: string (UUID) - Primary identifier
- fromAccountId: string - Source account reference
- toAccountId: string - Destination account reference
- amount: number - Transfer amount (precision decimal)
- description: string - Transfer purpose or notes
- date: Date - Transfer execution date
- createdAt: Date - Record creation timestamp

#### TypeScript Interface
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

#### Relationships
- References two Accounts (from/to)
- Has exactly two Transactions (source debit, destination credit)

## API Specification

### REST API Specification

```yaml
openapi: 3.0.0
info:
  title: Expensia Financial Management API
  version: 1.0.0
  description: Privacy-first financial management platform with multi-account support, manual transaction entry, and configurable balance calculations
servers:
  - url: https://your-domain.vercel.app/api
    description: Production API (Vercel deployment)
  - url: http://localhost:3000/api
    description: Development API

paths:
  # Authentication Endpoints (Better Auth integration)
  /auth/signup:
    post:
      summary: User registration with email verification
      tags: [Authentication]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                email:
                  type: string
                  format: email
                password:
                  type: string
                  minLength: 8
                name:
                  type: string
              required: [email, password]
      responses:
        '201':
          description: Registration successful, verification email sent
        '409':
          description: Email already registered

  # Account Management
  /accounts:
    get:
      summary: Get all user accounts
      tags: [Accounts]
      security:
        - BearerAuth: []
      parameters:
        - name: type
          in: query
          schema:
            type: string
            enum: [REGULAR, CASH, SAVINGS, CREDIT, DEBT]
      responses:
        '200':
          description: List of accounts

    post:
      summary: Create new account
      tags: [Accounts]
      security:
        - BearerAuth: []

  # Transaction Management
  /transactions:
    get:
      summary: Search and filter transactions
      tags: [Transactions]
      security:
        - BearerAuth: []
      parameters:
        - name: accountId
          in: query
        - name: categoryId
          in: query
        - name: startDate
          in: query
        - name: endDate
          in: query
        - name: search
          in: query

    post:
      summary: Create new transaction
      tags: [Transactions]
      security:
        - BearerAuth: []

  # Recurring Transaction Management
  /transactions/recurring:
    get:
      summary: Get all user recurring transactions
      tags: [Recurring Transactions]
      security:
        - BearerAuth: []

    post:
      summary: Create new recurring transaction template
      tags: [Recurring Transactions]
      security:
        - BearerAuth: []

  # Transfer Management
  /transfers:
    post:
      summary: Create inter-account transfer
      tags: [Transfers]
      security:
        - BearerAuth: []

  # Dashboard Endpoints
  /dashboard/summary:
    get:
      summary: Get dashboard overview with balance calculations
      tags: [Dashboard]
      security:
        - BearerAuth: []
```

## Components

### AuthenticationService

**Responsibility:** Handle user registration, login, email verification, and session management using Better Auth with Resend email integration.

**Key Interfaces:**
- `/api/auth/*` - Better Auth endpoints for signup, signin, verification
- `useAuth()` - React hook for authentication state
- `AuthProvider` - Context provider for authentication state

**Dependencies:** Better Auth, Resend, Neon PostgreSQL, Zod validation

**Technology Stack:** Better Auth server components, React Context API, Resend email service, encrypted session management

### AccountManagementService

**Responsibility:** Complete CRUD operations for multi-account management across all five account types with real-time balance calculations and inclusion/exclusion controls.

**Key Interfaces:**
- `/api/accounts` - Account CRUD operations
- `/api/accounts/[id]/balance` - Real-time balance calculations
- `useAccounts()` - React hook for account state management
- `AccountBalanceEngine` - Real-time balance calculation service

**Dependencies:** Drizzle ORM, TransactionService, Zod validation

**Technology Stack:** Next.js API routes, Drizzle ORM with Neon PostgreSQL, TypeScript balance calculation engine, React Query for caching

### TransactionService

**Responsibility:** Manual transaction entry, recurring transaction template management, hierarchical categorization, and inter-account transfer processing with complete audit trails.

**Key Interfaces:**
- `/api/transactions` - Transaction CRUD with search/filtering
- `/api/transactions/recurring` - Recurring template management
- `/api/transfers` - Inter-account transfer operations
- `useTransactions()` - React hook for transaction state
- `RecurringTransactionEngine` - Template generation and scheduling service

**Dependencies:** AccountManagementService, CategoryService, Drizzle ORM, Zod validation

**Technology Stack:** Next.js API routes, Drizzle ORM, TypeScript scheduling logic, TanStack Table for data display, date-fns for scheduling calculations

### CategoryService

**Responsibility:** Hierarchical category management with unlimited depth, system defaults, user customization, and usage analytics for transaction classification.

**Key Interfaces:**
- `/api/categories` - Category CRUD operations
- `/api/categories/hierarchy` - Hierarchical category tree
- `useCategories()` - React hook for category state
- `CategoryHierarchyBuilder` - Tree construction and validation

**Dependencies:** Drizzle ORM, Zod validation

**Technology Stack:** Next.js API routes, Drizzle ORM with recursive queries, shadcn/ui Select components with search, DND Kit for category management

### DashboardService

**Responsibility:** Central financial overview with configurable balance perspectives, recent activity aggregation, and real-time updates across all accounts.

**Key Interfaces:**
- `/api/dashboard/summary` - Aggregated financial overview
- `/api/dashboard/perspectives` - Custom balance view configurations
- `useDashboard()` - React hook for dashboard state
- `FinancialPerspectiveEngine` - Configurable balance calculations

**Dependencies:** AccountManagementService, TransactionService, Drizzle ORM

**Technology Stack:** Next.js API routes with optimized queries, Recharts for data visualization, real-time updates via React state, shadcn/ui components for layout

### UIComponentLibrary

**Responsibility:** Consistent, accessible UI components built on shadcn/ui with financial-specific customizations and mobile-optimized interactions.

**Key Interfaces:**
- Financial components (BalanceDisplay, TransactionCard, AccountTypeIndicator)
- Form components (CurrencyInput, CategorySelect, DatePicker)
- Layout components (DashboardLayout, MobileNavigation)
- Recurring components (TemplateCard, ScheduleBuilder, FrequencyPicker)

**Dependencies:** shadcn/ui, Radix UI, Tailwind CSS, Tabler Icons, DND Kit

**Technology Stack:** React components with TypeScript, shadcn/ui design system, Tailwind CSS v4, Framer Motion for animations, Vaul for mobile drawers

## Core Workflows

### User Registration and Authentication Flow

```mermaid
sequenceDiagram
    participant U as User Browser
    participant FE as Next.js Frontend
    participant BA as Better Auth
    participant DB as Neon PostgreSQL
    participant R as Resend Email

    U->>FE: Navigate to /signup
    FE->>U: Display registration form
    U->>FE: Submit email/password
    FE->>BA: POST /api/auth/signup
    BA->>DB: Check email uniqueness
    BA->>DB: Create user record (unverified)
    BA->>R: Send verification email
    R->>U: Delivery verification email
    BA->>FE: Registration success response
    FE->>U: Show "Check email" message
    
    Note over U: User clicks email link
    U->>BA: GET /api/auth/verify?token=xyz
    BA->>DB: Validate token & mark verified
    BA->>FE: Redirect to dashboard
    FE->>U: Show authenticated dashboard
```

### Manual Transaction Entry with Recurring Template

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant TS as TransactionService
    participant AS as AccountService
    participant CS as CategoryService
    participant RTE as RecurringTransactionEngine
    participant DB as Database

    U->>FE: Click "Add Transaction"
    FE->>AS: GET /api/accounts (load user accounts)
    FE->>CS: GET /api/categories (load hierarchy)
    FE->>U: Display transaction form

    U->>FE: Fill transaction details
    U->>FE: Toggle "Make Recurring"
    FE->>U: Show scheduling options
    U->>FE: Configure recurring schedule
    FE->>RTE: Preview upcoming transactions
    RTE->>FE: Return preview dates
    FE->>U: Show preview
    
    U->>FE: Submit transaction
    FE->>TS: POST /api/transactions
    TS->>DB: Begin transaction
    TS->>DB: Insert transaction record
    TS->>RTE: POST /api/recurring-transactions
    RTE->>DB: Insert recurring template
    TS->>AS: Trigger balance recalculation
    AS->>DB: Update account balance
    DB->>TS: Commit transaction
    TS->>FE: Success response with updated balance
    FE->>U: Show confirmation + balance update
```

## Database Schema

```sql
-- Users table with authentication and preferences
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    email_verified BOOLEAN DEFAULT FALSE,
    name VARCHAR(255),
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User preferences stored as JSONB for flexibility
CREATE TABLE user_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    currency VARCHAR(3) DEFAULT 'USD',
    default_view VARCHAR(20) DEFAULT 'netWorth' CHECK (default_view IN ('netWorth', 'liquidAssets', 'debtFree')),
    theme VARCHAR(10) DEFAULT 'system' CHECK (theme IN ('light', 'dark', 'system')),
    balance_visibility BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

-- Accounts with type constraints and balance tracking
CREATE TABLE accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('REGULAR', 'CASH', 'SAVINGS', 'CREDIT', 'DEBT')),
    balance DECIMAL(15,2) DEFAULT 0.00,
    initial_balance DECIMAL(15,2) DEFAULT 0.00,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    include_in_net_worth BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Categories with hierarchical structure
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE, -- NULL for system categories
    name VARCHAR(255) NOT NULL,
    parent_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    color VARCHAR(7), -- Hex color code
    is_system BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    transaction_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Recurring transaction templates
CREATE TABLE recurring_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    amount DECIMAL(15,2) NOT NULL CHECK (amount > 0),
    type VARCHAR(20) NOT NULL CHECK (type IN ('INCOME', 'EXPENSE')),
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    frequency VARCHAR(20) NOT NULL CHECK (frequency IN ('DAILY', 'WEEKLY', 'BIWEEKLY', 'MONTHLY', 'BIMONTHLY', 'QUARTERLY', 'SEMIANNUALLY', 'ANNUALLY')),
    start_date DATE NOT NULL,
    end_date DATE, -- NULL for indefinite
    next_due_date DATE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    auto_generate BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Transfer pairs for inter-account transfers
CREATE TABLE transfer_pairs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    from_account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    to_account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    amount DECIMAL(15,2) NOT NULL CHECK (amount > 0),
    description TEXT NOT NULL,
    date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CHECK (from_account_id != to_account_id)
);

-- Transactions with recurring and transfer support
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL CHECK (type IN ('INCOME', 'EXPENSE', 'TRANSFER')),
    amount DECIMAL(15,2) NOT NULL CHECK (amount > 0),
    description TEXT NOT NULL,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    date DATE NOT NULL,
    transfer_pair_id UUID REFERENCES transfer_pairs(id) ON DELETE SET NULL,
    recurring_transaction_id UUID REFERENCES recurring_transactions(id) ON DELETE SET NULL,
    is_recurring BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Comprehensive indexing for performance
CREATE INDEX idx_accounts_user_id ON accounts(user_id);
CREATE INDEX idx_transactions_account_id ON transactions(account_id);
CREATE INDEX idx_transactions_date ON transactions(date);
CREATE INDEX idx_recurring_next_due ON recurring_transactions(next_due_date);
```

## Frontend Architecture

### Component Organization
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

### State Management Architecture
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

## Backend Architecture

### Function Organization (Serverless)
```
app/api/
├── auth/                         # Better Auth integration
├── accounts/                     # Account management
├── transactions/                 # Transaction operations
│   └── recurring/               # Recurring templates
├── transfers/                   # Inter-account transfers
├── categories/                  # Category management
├── dashboard/                   # Dashboard data
└── cron/                        # Automated jobs
```

### Data Access Layer
```typescript
// Repository pattern with Drizzle ORM
export class AccountService {
  static async calculateRealTimeBalance(accountId: string): Promise<number> {
    // Complex balance calculation logic with account type handling
  }

  static async getBalancePerspective(userId: string, perspective: BalancePerspective) {
    // Configurable balance calculations for different financial views
  }
}
```

## Unified Project Structure

**Note**: This project has been refactored to follow enterprise-grade architecture patterns. For the complete detailed structure including the new feature-based organization, shared utilities, and consolidated test structure, see the dedicated [Project Structure Documentation](./architecture/unified-project-structure.md).

### High-Level Overview
```
expensia/
├── .github/                      # CI/CD workflows
├── public/                      # Static assets
├── src/                         # Main application source
│   ├── app/                     # Next.js App Router (pages & API routes)
│   ├── features/                # ✨ Feature-based modules (NEW)
│   │   ├── accounts/            # Account management feature
│   │   ├── dashboard/           # Dashboard feature
│   │   └── transactions/        # Transaction feature (future)
│   ├── shared/                  # ✨ Cross-cutting concerns (NEW)
│   │   ├── hooks/               # Custom React hooks for data fetching
│   │   ├── services/            # API service layer
│   │   ├── utils/               # Formatting and utility functions
│   │   └── constants/           # Application constants
│   ├── components/              # UI Components
│   │   ├── common/              # ✨ Reusable common components (NEW)
│   │   ├── ui/                  # shadcn/ui primitives
│   │   └── ...                  # Legacy and specialized components
│   ├── lib/                     # Core utilities and configurations
│   ├── db/                      # Database layer
│   └── types/                   # TypeScript type definitions
├── tests/                       # ✨ Consolidated test structure (NEW)
│   ├── api/                     # API endpoint tests
│   ├── components/              # Component tests
│   └── lib/                     # Utility tests
├── docs/                        # Documentation
├── drizzle/                     # Database configuration
└── [config files]               # Package.json, env files, etc.
```

### Key Architecture Improvements
- **Feature-Based Organization**: Related functionality grouped in `src/features/`
- **Shared Utilities**: Common hooks, services, and utilities in `src/shared/`
- **Consolidated Testing**: All tests organized in `tests/` directory
- **Reusable Components**: Prop-driven components in `src/components/common/`
- **Layered Architecture**: Clear separation between presentation, business logic, and data layers

## Development Workflow

### Local Development Setup
```bash
# Install dependencies
pnpm install

# Set up environment
cp .env.example .env.local

# Database setup
pnpm db:push
pnpm db:seed

# Start development
pnpm dev
```

### Development Commands
```bash
# Development
pnpm dev              # Start with Turbopack
pnpm db:studio        # Database management UI

# Build and test
pnpm build            # Production build
pnpm lint             # Code quality check
pnpm type-check       # TypeScript validation
```

## Deployment Architecture

### Deployment Strategy
- **Platform:** Vercel with automatic deployment from Git
- **Environment:** Production, Preview (PR branches), Development (local)
- **Database:** Neon PostgreSQL with automatic backups and branching

### CI/CD Pipeline
- **Lint & Type Check:** ESLint + TypeScript validation on all commits
- **Preview Deployments:** Automatic preview URLs for pull requests
- **Production Deployment:** Automatic deployment on main branch merges

## Security and Performance

### Security Requirements
- **Frontend:** CSP headers, XSS prevention, secure token storage
- **Backend:** Input validation, rate limiting, CORS policy
- **Authentication:** httpOnly cookies, secure session management, password policies

### Performance Optimization
- **Frontend:** <500KB bundle target, lazy loading, React Query caching
- **Backend:** <500ms response times, database optimization, edge caching

## Testing Strategy

### Testing Pyramid
- **E2E Tests:** Playwright for complete user workflows
- **Integration Tests:** API route testing with database
- **Unit Tests:** Component and utility function testing

## Coding Standards

### Critical Rules
- **Type Sharing:** Define types in `src/types/` and import consistently
- **API Error Handling:** Standardized error responses with Zod validation  
- **Environment Variables:** Access through config objects, never direct `process.env`
- **Authentication Check:** All protected routes validate session first
- **Balance Calculations:** Use `AccountService` for consistency
- **Mobile Responsiveness:** Touch targets ≥44px, mobile-first design

### Error Handling Strategy
- **Unified Error Format:** Consistent API error structure with codes, messages, timestamps
- **Frontend Error Handling:** User-friendly messages with toast notifications
- **Backend Error Handling:** Proper HTTP status codes with detailed logging

## Monitoring and Observability

### Monitoring Stack
- **Frontend:** Vercel Analytics + Web Vitals tracking
- **Backend:** Vercel Functions monitoring + custom metrics
- **Error Tracking:** Console logging with structured error data
- **Performance:** Vercel Speed Insights + custom performance markers

### Key Metrics
- **Frontend:** Core Web Vitals, JavaScript errors, API response times
- **Backend:** Endpoint response times, database query performance, error rates

---

*Architecture document generated by Winston (Architect) - 🏗️*