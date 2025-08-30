# Epic 2: Transaction Management & Balance Engine

**Epic Goal:** Enable comprehensive manual transaction logging with hierarchical categorization and real-time balance calculations across all accounts, providing users with configurable financial perspectives and the core expense tracking functionality that delivers immediate financial consciousness benefits.

## Story 2.1: Manual Transaction Entry System

As a user seeking financial consciousness,
I want to manually log transactions with detailed information, categorization, and recurring templates,
so that I can maintain awareness of my spending while efficiently managing regular expenses.

### Acceptance Criteria

1. User can create transactions with account selection from all active accounts
2. User can classify transactions as income or expense with clear visual indicators
3. User can assign hierarchical categories (e.g., Food > Groceries > Organic)
4. User can specify transaction date with calendar picker and manual entry options
5. User can enter transaction amount with proper decimal validation and formatting
6. User can add optional notes for transaction context and reference
7. Transaction entry form includes validation for all required fields
8. Mobile transaction entry optimized for quick on-the-go logging
9. Transaction entry provides immediate confirmation and balance update preview
10. User can create recurring transaction templates with customizable date scheduling (weekly, monthly, custom intervals)
11. User can generate transactions from templates with date selection and modification options
12. User can manage recurring templates with editing, pausing, and deletion capabilities
13. Form autosaves draft data to prevent loss during entry process
14. All transaction data maintains type safety throughout the entry process

## Story 2.2: Recurring Transaction Templates & Scheduling

As a user managing regular expenses and income,
I want to create recurring transaction templates with flexible date scheduling,
so that I can efficiently log repetitive transactions while maintaining conscious control over my finances.

### Acceptance Criteria

1. User can create recurring templates from existing transactions or build new ones from scratch
2. Templates support all transaction types (income, expense) with full categorization and account assignment
3. User can configure recurring schedules: weekly, monthly, quarterly, yearly, or custom intervals
4. User can set specific days of the week, month, or year for template execution
5. Templates allow date flexibility for generated transactions with user-selectable dates
6. User can preview upcoming recurring transactions with scheduled dates
7. User can pause, resume, or permanently delete recurring templates
8. User can modify template details (amount, category, account) with option to apply to future instances only
9. Generated transactions from templates can be individually edited without affecting the template
10. Mobile interface supports full recurring transaction management with touch-optimized scheduling controls
11. System provides clear visual indicators for template-generated transactions vs manually entered ones
12. User can bulk generate multiple instances of recurring templates for planning purposes

## Story 2.3: Hierarchical Category Management

As a user wanting detailed expense analysis,
I want to organize transactions using hierarchical categories without complexity overhead,
so that I can analyze spending patterns at different levels of granularity.

### Acceptance Criteria

1. System provides default category hierarchy covering common expense and income types
2. User can create custom categories with unlimited depth (Food > Groceries > Organic)
3. User can edit existing categories without affecting historical transaction data
4. Category selection interface shows hierarchy clearly with visual nesting indicators
5. User can search categories by name for quick selection during transaction entry
6. Mobile category selection works efficiently with touch-friendly hierarchy navigation
7. Categories support color coding for visual identification across interfaces
8. User can merge categories while preserving all associated transaction history
9. Category management includes usage statistics showing transaction counts
10. Unused categories can be archived while maintaining data integrity
11. Category hierarchy exports and imports for backup and restore functionality

## Story 2.4: Real-Time Balance Calculation Engine

As a user managing multiple accounts,
I want to see accurate, real-time balance updates across all my accounts whenever I add transactions,
so that I can trust my financial data and make informed spending decisions.

### Acceptance Criteria

1. Account balances update immediately when transactions are added, edited, or deleted
2. Balance calculations handle all account types correctly (Regular, Cash, Savings, Credit, Debt)
3. Credit and Debt accounts show balances with appropriate positive/negative indicators
4. Dashboard totals reflect all balance changes in real-time without page refresh
5. Balance engine maintains 99.9%+ calculation accuracy through TypeScript type safety
6. System handles concurrent transaction entry without balance calculation conflicts
7. Balance calculations include proper rounding for currency precision
8. Historical balance states can be reconstructed from transaction history
9. Balance engine performance maintains sub-500ms response times for updates
10. All balance calculations work consistently across mobile and desktop interfaces
11. Balance updates trigger appropriate UI animations and visual feedback

## Story 2.5: Configurable Financial Perspectives

As a user with complex financial needs,
I want to configure which accounts are included in different balance calculations,
so that I can view my finances from multiple perspectives (net worth, liquid assets, debt-free calculations).

### Acceptance Criteria

1. User can create custom balance views with inclusion/exclusion controls for each account
2. System provides preset perspectives: Total Net Worth, Liquid Assets Only, Debt-Free View
3. User can name custom perspectives and save them for quick access
4. Balance perspectives update in real-time as account balances change
5. Dashboard shows multiple perspectives simultaneously for comprehensive overview
6. User can set default perspective for primary dashboard display
7. Mobile interface provides easy switching between different financial perspectives
8. Perspective calculations maintain accuracy and consistency across all views
9. User can export perspective data for external analysis or record-keeping
10. Perspective configurations persist across user sessions and devices
11. Historical perspective calculations can be generated for any past date
