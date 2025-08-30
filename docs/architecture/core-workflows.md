# Core Workflows

## User Registration and Authentication Flow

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

## Manual Transaction Entry with Recurring Template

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
