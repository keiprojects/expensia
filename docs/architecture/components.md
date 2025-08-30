# Components

## AuthenticationService

**Responsibility:** Handle user registration, login, email verification, and session management using Better Auth with Resend email integration.

**Key Interfaces:**
- `/api/auth/*` - Better Auth endpoints for signup, signin, verification
- `useAuth()` - React hook for authentication state
- `AuthProvider` - Context provider for authentication state

**Dependencies:** Better Auth, Resend, Neon PostgreSQL, Zod validation

**Technology Stack:** Better Auth server components, React Context API, Resend email service, encrypted session management

## AccountManagementService

**Responsibility:** Complete CRUD operations for multi-account management across all five account types with real-time balance calculations and inclusion/exclusion controls.

**Key Interfaces:**
- `/api/accounts` - Account CRUD operations
- `/api/accounts/[id]/balance` - Real-time balance calculations
- `useAccounts()` - React hook for account state management
- `AccountBalanceEngine` - Real-time balance calculation service

**Dependencies:** Drizzle ORM, TransactionService, Zod validation

**Technology Stack:** Next.js API routes, Drizzle ORM with Neon PostgreSQL, TypeScript balance calculation engine, React Query for caching

## TransactionService

**Responsibility:** Manual transaction entry, recurring transaction template management, hierarchical categorization, and inter-account transfer processing with complete audit trails.

**Key Interfaces:**
- `/api/transactions` - Transaction CRUD with search/filtering
- `/api/transactions/recurring` - Recurring template management
- `/api/transfers` - Inter-account transfer operations
- `useTransactions()` - React hook for transaction state
- `RecurringTransactionEngine` - Template generation and scheduling service

**Dependencies:** AccountManagementService, CategoryService, Drizzle ORM, Zod validation

**Technology Stack:** Next.js API routes, Drizzle ORM, TypeScript scheduling logic, TanStack Table for data display, date-fns for scheduling calculations

## CategoryService

**Responsibility:** Hierarchical category management with unlimited depth, system defaults, user customization, and usage analytics for transaction classification.

**Key Interfaces:**
- `/api/categories` - Category CRUD operations
- `/api/categories/hierarchy` - Hierarchical category tree
- `useCategories()` - React hook for category state
- `CategoryHierarchyBuilder` - Tree construction and validation

**Dependencies:** Drizzle ORM, Zod validation

**Technology Stack:** Next.js API routes, Drizzle ORM with recursive queries, shadcn/ui Select components with search, DND Kit for category management

## DashboardService

**Responsibility:** Central financial overview with configurable balance perspectives, recent activity aggregation, and real-time updates across all accounts.

**Key Interfaces:**
- `/api/dashboard/summary` - Aggregated financial overview
- `/api/dashboard/perspectives` - Custom balance view configurations
- `useDashboard()` - React hook for dashboard state
- `FinancialPerspectiveEngine` - Configurable balance calculations

**Dependencies:** AccountManagementService, TransactionService, Drizzle ORM

**Technology Stack:** Next.js API routes with optimized queries, Recharts for data visualization, real-time updates via React state, shadcn/ui components for layout

## UIComponentLibrary

**Responsibility:** Consistent, accessible UI components built on shadcn/ui with financial-specific customizations and mobile-optimized interactions.

**Key Interfaces:**
- Financial components (BalanceDisplay, TransactionCard, AccountTypeIndicator)
- Form components (CurrencyInput, CategorySelect, DatePicker)
- Layout components (DashboardLayout, MobileNavigation)
- Recurring components (TemplateCard, ScheduleBuilder, FrequencyPicker)

**Dependencies:** shadcn/ui, Radix UI, Tailwind CSS, Tabler Icons, DND Kit

**Technology Stack:** React components with TypeScript, shadcn/ui design system, Tailwind CSS v4, Framer Motion for animations, Vaul for mobile drawers
