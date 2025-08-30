# Expensia Product Requirements Document (PRD)

## Goals and Background Context

### Goals

- Deliver complete financial tracking autonomy with sophisticated multi-account management while maintaining full data privacy and user control
- Enable comprehensive transaction logging across five account types (Regular, Cash, Savings, Credit, Debt) with unlimited instances per type
- Provide dynamic balance calculation engine with configurable inclusion/exclusion controls for different financial perspectives
- Increase user financial consciousness through deliberate manual transaction entry and detailed spending analysis
- Build enterprise-level financial management capabilities tailored for individual use with type-safe architecture
- Achieve 70%+ monthly active user rate with comprehensive multi-account adoption within 60 days

### Background Context

Individuals managing personal finances face significant challenges with existing solutions that oversimplify account management or compromise data privacy through mandatory bank integrations. Current expense tracking apps force users into single-account models, require external bank connections that surrender data control, and lack sophisticated balance calculation flexibility. This creates fragmented financial understanding and reduces financial consciousness through over-automation.

Expensia addresses these gaps by treating manual tracking as a feature that increases financial mindfulness while providing comprehensive multi-account architecture. The solution serves privacy-conscious users who have outgrown basic expense trackers but don't want to surrender data control to automated solutions, delivering enterprise reliability at personal scale through modern TypeScript architecture and serverless scaling.

### Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| Aug 30, 2025 | 1.0 | Initial PRD creation from Project Brief | PM John |

## Requirements

### Functional Requirements

1. **FR1:** The system shall support user registration and secure authentication through Better Auth integration with session management and encrypted data storage
2. **FR2:** The system shall enable creation and management of unlimited instances across five account types (Regular, Cash, Savings, Credit, Debt) with individual naming and configuration
3. **FR3:** The system shall provide manual transaction entry with account selection, income/expense classification, hierarchical category assignment, date specification, optional notes, and recurring transaction templates with customizable scheduling
4. **FR4:** The system shall calculate real-time balances across all accounts with configurable inclusion/exclusion controls for different financial perspectives (net worth, liquid assets, debt-free calculations)
5. **FR5:** The system shall display a central dashboard with current balances, recent activity, account summaries grouped by type, and quick action access
6. **FR6:** The system shall enable inter-account transfer logging with automatic balance updates and complete audit trail maintenance
7. **FR7:** The system shall provide transaction search and filtering capabilities by account, category, date range, transaction type, and recurring transaction status
8. **FR8:** The system shall maintain hierarchical category management for detailed expense classification without complexity overhead
9. **FR9:** The system shall ensure mobile-responsive design with touch-optimized interfaces for seamless cross-device experience
10. **FR10:** The system shall process all financial calculations locally without external API integrations to maintain complete data privacy

### Non-Functional Requirements

1. **NFR1:** The system shall maintain sub-2-second initial page load times and sub-500ms transaction entry response times across all supported devices
2. **NFR2:** The system shall achieve 99.5% uptime availability with robust error handling and graceful degradation capabilities
3. **NFR3:** The system shall support modern web browsers (Chrome 100+, Firefox 100+, Safari 15+, Edge 100+) with full responsive functionality
4. **NFR4:** The system shall implement comprehensive TypeScript type safety throughout frontend and backend to prevent calculation errors
5. **NFR5:** The system shall maintain calculation accuracy of 99.9%+ for all balance computations and inter-account transfers
6. **NFR6:** The system shall ensure end-to-end encryption for sensitive financial data with secure session management
7. **NFR7:** The system shall optimize for mobile performance on 3G networks while maintaining full functionality
8. **NFR8:** The system shall scale serverlessly through Neon PostgreSQL and Vercel infrastructure without performance degradation
9. **NFR9:** The system shall maintain zero external API dependencies to preserve complete user data privacy and control
10. **NFR10:** The system shall ensure GDPR-compliant data handling with user-controlled data retention and deletion capabilities

## User Interface Design Goals

### Overall UX Vision

Expensia delivers a clean, intuitive financial dashboard that prioritizes data clarity and conscious financial interaction. The interface emphasizes manual transaction entry as a mindful practice rather than a burden, with streamlined workflows that make complex multi-account management feel natural and organized. Visual hierarchy guides users through financial insights while maintaining the sophistication needed for comprehensive account management without overwhelming complexity.

### Key Interaction Paradigms

- **Conscious Transaction Entry:** Transaction logging designed as a mindful moment with clear visual feedback and confirmation flows
- **Account-Centric Navigation:** Primary navigation organized around account types with visual indicators for balance states and recent activity
- **Progressive Disclosure:** Complex features (balance configurations, advanced filtering) revealed progressively to maintain interface simplicity
- **Touch-First Design:** All interactions optimized for mobile touch with generous tap targets and gesture-friendly navigation
- **Real-Time Feedback:** Immediate visual updates for balance calculations and transaction impacts across account views

### Core Screens and Views

From a product perspective, the most critical screens necessary to deliver the PRD values and goals:

- **Dashboard Overview:** Central command center showing account summaries, recent activity, and quick action access
- **Transaction Entry Form:** Streamlined manual logging interface with account selection and category assignment
- **Account Detail Views:** Individual account management with transaction history and balance calculation controls
- **Account Management Screen:** CRUD operations for creating and configuring multiple accounts across all five types
- **Transaction Search & Filter:** Comprehensive transaction discovery with multi-criteria filtering capabilities
- **Balance Configuration Panel:** Settings interface for inclusion/exclusion controls across different financial perspectives
- **Transfer Management:** Inter-account transfer logging with automatic balance reconciliation

### Accessibility: WCAG AA

Full WCAG AA compliance ensuring financial management accessibility for users with diverse abilities, including keyboard navigation support, screen reader compatibility, and sufficient color contrast ratios for financial data visualization.

### Branding

Clean, professional financial interface with emphasis on data clarity and trust. Modern typography hierarchy supporting complex financial information display, consistent color system for account types and transaction categories, and subtle visual indicators for balance states and calculation modes. Privacy-focused visual language that conveys security and user control without corporate banking aesthetics.

### Target Device and Platforms: Web Responsive

Web Responsive design supporting desktop, tablet, and mobile viewports with progressive enhancement. Optimized mobile experience for on-the-go transaction entry while maintaining full functionality across all screen sizes. Progressive Web App capabilities planned for Phase 2 to enable offline transaction entry and native mobile experience.

## Technical Assumptions

### Repository Structure: Monorepo

Single repository architecture with clear separation between frontend components, API routes, database schemas, and shared type definitions. Centralized types file ensures consistency across frontend and backend operations while maintaining development efficiency for the single developer/small team constraint.

### Service Architecture

**Serverless-first approach** using Next.js 15 with App Router architecture handling all backend logic through API routes. Stateless operations optimized for scaling with edge-optimized static asset delivery. Zero external API integrations maintain privacy principles while requiring self-contained implementation of all financial calculations and analytics.

### Testing Requirements

**Unit + Integration testing** with comprehensive coverage for financial calculations and balance operations. Type-safe architecture with TypeScript 5.0+ provides compile-time error prevention, supplemented by runtime testing for critical financial operations. Manual testing convenience methods for complex multi-account scenarios and mobile-responsive verification.

### Additional Technical Assumptions and Requests

**Frontend Technology Stack:**
- Next.js 15 with App Router for optimal performance and developer experience
- React 18+ with TypeScript 5.0+ for complete type safety throughout
- Tailwind CSS v4 for utility-first styling system and responsive design
- Mobile-first responsive design with touch-optimized interfaces

**Backend & Database:**
- Next.js API routes with serverless functions for backend logic
- Neon PostgreSQL serverless database with automated backups
- Drizzle ORM for type-safe database operations and connection pooling
- Comprehensive input validation and SQL injection prevention

**Authentication & Email Services:**
- Better Auth for secure user registration and session management
- **Resend integration** for transactional email services including:
  - User verification emails during registration
  - Password reset functionality
  - Future budget notifications and alerts (Phase 2)
- End-to-end encryption for sensitive financial data

**Hosting & Infrastructure:**
- Vercel deployment platform with edge functions and CDN optimization
- Automatic HTTPS and seamless CI/CD integration from GitHub
- Performance targets: sub-2-second page loads, sub-500ms transaction responses
- 99.5% uptime SLA with optimized mobile performance on 3G networks

**Development & Operational Constraints:**
- Must maintain zero external API integrations beyond Resend for email
- All technology choices require free tiers or reasonable individual developer pricing
- 6-month development timeline requiring efficient stack and focused scope
- GDPR-compliant data handling with user-controlled retention and deletion

## Epic List

### Proposed Epic Structure:

**Epic 1: Foundation & Core Account Management**
Establish project infrastructure, user authentication with Resend email verification, and complete multi-account CRUD operations across all five account types (Regular, Cash, Savings, Credit, Debt) with basic dashboard overview.

**Epic 2: Transaction Management & Balance Engine**  
Implement comprehensive manual transaction logging with hierarchical categorization, recurring transaction templates, real-time balance calculations across accounts, and configurable inclusion/exclusion controls for different financial perspectives (net worth, liquid assets, debt-free views).

**Epic 3: Inter-Account Operations & Search**
Enable inter-account transfer functionality with automatic balance updates, complete audit trails, and comprehensive transaction search/filtering capabilities for historical analysis and financial insights.

## Epic 1: Foundation & Core Account Management

**Epic Goal:** Establish secure project infrastructure with user authentication and complete multi-account management system, enabling users to register, verify their email via Resend, and create/manage unlimited instances across all five account types with basic dashboard overview for immediate financial organization value.

### Story 1.1: User Registration & Authentication System

As a privacy-conscious individual,
I want to securely register and authenticate with email verification,
so that I can access my personal financial data with confidence in data protection.

#### Acceptance Criteria

1. User can register with email and secure password meeting complexity requirements
2. Registration triggers automatic email verification via Resend integration
3. User receives verification email with secure token and clear instructions
4. Email verification activates account and enables full system access
5. User can log in with verified credentials and maintain secure session
6. Password reset functionality works through Resend email delivery
7. Better Auth integration provides secure session management and encryption
8. All authentication flows include proper error handling and user feedback
9. Mobile-responsive authentication forms work seamlessly across devices
10. User data encryption meets financial application security standards

### Story 1.2: Multi-Account Type Management System

As a user with complex financial needs,
I want to create and manage multiple accounts across all five types (Regular, Cash, Savings, Credit, Debt),
so that I can organize my finances according to my real-world account structure.

#### Acceptance Criteria

1. User can create unlimited instances of Regular accounts (checking, business, etc.)
2. User can create unlimited instances of Cash accounts with custom naming
3. User can create unlimited instances of Savings accounts (emergency, goals, etc.)
4. User can create unlimited instances of Credit accounts (cards, lines of credit)
5. User can create unlimited instances of Debt accounts (loans, mortgages)
6. Each account supports custom naming and optional description fields
7. Account creation includes initial balance entry with proper validation
8. User can edit account details (name, description) after creation
9. User can deactivate accounts while preserving transaction history
10. Account list displays clearly grouped by type with visual indicators
11. Mobile interface supports easy account creation and management
12. All account operations include proper error handling and confirmation

### Story 1.3: Basic Financial Dashboard Overview

As a user managing multiple accounts,
I want a central dashboard showing my account summaries and recent activity,
so that I can quickly understand my current financial position across all accounts.

#### Acceptance Criteria

1. Dashboard displays total balance summary with all active accounts included
2. Account summaries show current balances grouped by account type
3. Each account type section shows individual account names and balances
4. Dashboard shows recent activity across all accounts in chronological order
5. Quick action buttons provide easy access to common tasks (add transaction, create account)
6. Balance calculations update in real-time as underlying data changes
7. Mobile dashboard maintains full functionality with touch-optimized layout
8. Dashboard loads quickly (sub-2-second target) with smooth transitions
9. Visual hierarchy clearly distinguishes between account types and individual accounts
10. Empty states provide clear guidance for new users to add their first accounts

## Epic 2: Transaction Management & Balance Engine

**Epic Goal:** Enable comprehensive manual transaction logging with hierarchical categorization and real-time balance calculations across all accounts, providing users with configurable financial perspectives and the core expense tracking functionality that delivers immediate financial consciousness benefits.

### Story 2.1: Manual Transaction Entry System

As a user seeking financial consciousness,
I want to manually log transactions with detailed information, categorization, and recurring templates,
so that I can maintain awareness of my spending while efficiently managing regular expenses.

#### Acceptance Criteria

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

### Story 2.2: Recurring Transaction Templates & Scheduling

As a user managing regular expenses and income,
I want to create recurring transaction templates with flexible date scheduling,
so that I can efficiently log repetitive transactions while maintaining conscious control over my finances.

#### Acceptance Criteria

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

### Story 2.3: Hierarchical Category Management

As a user wanting detailed expense analysis,
I want to organize transactions using hierarchical categories without complexity overhead,
so that I can analyze spending patterns at different levels of granularity.

#### Acceptance Criteria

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

### Story 2.4: Real-Time Balance Calculation Engine

As a user managing multiple accounts,
I want to see accurate, real-time balance updates across all my accounts whenever I add transactions,
so that I can trust my financial data and make informed spending decisions.

#### Acceptance Criteria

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

### Story 2.5: Configurable Financial Perspectives

As a user with complex financial needs,
I want to configure which accounts are included in different balance calculations,
so that I can view my finances from multiple perspectives (net worth, liquid assets, debt-free calculations).

#### Acceptance Criteria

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

## Epic 3: Inter-Account Operations & Search

**Epic Goal:** Complete the MVP with inter-account transfer functionality, comprehensive transaction search capabilities, and audit trail maintenance, enabling users to achieve full financial management control with accurate reconciliation and historical analysis capabilities.

### Story 3.1: Inter-Account Transfer System

As a user managing multiple accounts,
I want to log transfers between my accounts with automatic balance updates,
so that I can maintain accurate account balances and complete financial reconciliation.

#### Acceptance Criteria

1. User can create transfers between any two active accounts with source and destination selection
2. Transfer entry automatically creates corresponding transactions in both accounts
3. Transfer transactions maintain linkage for audit trail and reconciliation purposes
4. Source account balance decreases and destination account balance increases simultaneously
5. Transfer categorization clearly identifies transactions as internal transfers vs expenses/income
6. User can add transfer notes for context and reference (loan payments, savings goals, etc.)
7. Transfer date can be specified with proper validation and historical entry support
8. Transfer amounts include validation to prevent overdrafts in Regular/Cash/Savings accounts
9. Mobile transfer interface provides intuitive account selection and amount entry
10. Transfer confirmation shows preview of balance impacts before execution
11. Transfer history maintains complete audit trail with linked transaction pairs
12. User can reverse transfers with proper balance restoration and audit documentation

### Story 3.2: Comprehensive Transaction Search & Filtering

As a user building financial insights,
I want to search and filter my transactions using multiple criteria,
so that I can analyze spending patterns, find specific transactions, and generate financial insights.

#### Acceptance Criteria

1. User can search transactions by keyword across all text fields (notes, categories, amounts)
2. User can filter transactions by specific accounts or account types
3. User can filter transactions by categories including hierarchical category selection
4. User can filter transactions by date ranges with preset options and custom ranges
5. User can filter transactions by type (income, expense, transfer) with visual indicators
6. User can combine multiple filter criteria for sophisticated transaction discovery
7. Search results display with sortable columns (date, amount, account, category)
8. Mobile search interface maintains full filtering functionality with touch optimization
9. Search performance maintains sub-500ms response times for large transaction datasets
10. User can save frequently used search/filter combinations for quick access
11. Search results can be exported for external analysis or record-keeping
12. Search includes fuzzy matching for typos and partial matches

### Story 3.3: Historical Analysis & Audit Trail

As a user maintaining comprehensive financial records,
I want complete audit trails and historical analysis capabilities,
so that I can verify account accuracy, analyze trends, and maintain financial transparency.

#### Acceptance Criteria

1. System maintains complete audit trail for all account and transaction modifications
2. User can view account balance history for any date range with daily snapshots
3. Transaction history shows modification timestamps and original values for edited entries
4. User can generate account reconciliation reports comparing expected vs actual balances
5. Historical balance calculations can be reconstructed from transaction history at any point
6. Transfer audit trails maintain linkage between source and destination transactions
7. User can export complete financial history for backup or external analysis
8. Account activity reports show comprehensive transaction summaries by time period
9. Mobile interface provides access to historical data with touch-friendly navigation
10. Audit trail includes user action logging for security and data integrity verification
11. Historical data maintains accuracy even when categories or accounts are modified
12. System supports data retention policies while preserving essential audit information

## Checklist Results Report

*This section will be completed after running the pm-checklist validation.*

## Next Steps

### UX Expert Prompt

Create comprehensive UI/UX specifications for Expensia's privacy-focused financial management platform, emphasizing conscious transaction entry workflows, multi-account dashboard design, and mobile-optimized interfaces that support the manual-first philosophy while delivering enterprise-level functionality.

### Architect Prompt

Design technical architecture for Expensia using Next.js 15, TypeScript, Neon PostgreSQL, and Vercel deployment, focusing on type-safe financial calculations, real-time balance engines, multi-account data modeling, and serverless scalability while maintaining zero external API integrations for complete data privacy.