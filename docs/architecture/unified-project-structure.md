# Unified Project Structure

## Overview
This project follows an enterprise-grade architecture with feature-based organization, layered separation of concerns, and reusable component patterns.

## Root Structure
```
expensia/
├── .github/                      # CI/CD workflows
├── public/                      # Static assets
├── src/                         # Main application source (detailed below)
├── tests/                       # Consolidated test structure
├── docs/                        # Documentation
├── drizzle/                     # Database configuration
├── .env.example                 # Environment template
├── components.json              # shadcn/ui configuration
├── package.json                 # Dependencies and scripts
└── README.md                    # Project documentation
```

## Source Code Structure (`src/`)
```
src/
├── app/                         # Next.js App Router
│   ├── (auth)/                  # Auth route group
│   │   ├── forgot-password/     # Password reset page
│   │   ├── reset-password/      # Password reset confirmation
│   │   ├── sign-in/             # Login page
│   │   ├── sign-up/             # Registration page
│   │   ├── verify-email/        # Email verification
│   │   └── layout.tsx           # Auth layout wrapper
│   ├── dashboard/               # Protected dashboard group
│   │   ├── accounts/            # Account management page
│   │   ├── page.tsx             # Dashboard overview
│   │   └── layout.tsx           # Dashboard layout
│   ├── api/                     # Backend API routes
│   │   ├── accounts/            # Account CRUD endpoints
│   │   ├── auth/                # Authentication endpoints
│   │   ├── dashboard/           # Dashboard data endpoints
│   │   ├── debug/               # Development debugging
│   │   └── events/              # Event handling endpoints
│   ├── globals.css              # Global styles
│   ├── layout.tsx               # Root layout
│   ├── loading.tsx              # Global loading component
│   ├── forbidden.tsx            # 403 error page
│   └── page.tsx                 # Landing page
├── features/                    # Feature-based modules
│   ├── accounts/                # Account management feature
│   │   └── components/          # Account-specific components
│   │       ├── account-card.tsx           # Individual account display
│   │       └── accounts-grid.tsx          # Account collection view
│   ├── dashboard/               # Dashboard feature
│   │   └── components/          # Dashboard-specific components
│   │       └── dashboard-overview.tsx     # Main dashboard component
│   └── transactions/            # Transaction feature (future)
├── shared/                      # Cross-cutting concerns
│   ├── hooks/                   # Custom React hooks
│   │   ├── use-api.ts           # Generic API state management
│   │   ├── use-accounts.ts      # Account data operations
│   │   ├── use-dashboard.ts     # Dashboard data fetching
│   │   └── index.ts             # Barrel exports
│   ├── services/                # Service layer
│   │   └── api.service.ts       # Centralized HTTP client
│   ├── utils/                   # Utility functions
│   │   ├── format.ts            # Formatting utilities
│   │   └── index.ts             # Barrel exports
│   └── constants/               # Application constants
│       └── financial.ts         # Financial domain constants
├── components/                  # UI Components
│   ├── common/                  # Reusable common components
│   │   ├── loading-spinner.tsx  # Consistent loading states
│   │   ├── error-message.tsx    # Standardized error display
│   │   └── index.ts             # Barrel exports
│   ├── layout/                  # Layout-specific components
│   ├── forms/                   # Form components
│   ├── auth/                    # Authentication components
│   ├── financial/               # Legacy financial components
│   ├── nav-*.tsx                # Navigation components
│   ├── site-header.tsx          # Site header
│   ├── theme-*.tsx              # Theme management
│   └── ui/                      # shadcn/ui primitives
├── hooks/                       # Legacy custom hooks
├── lib/                         # Core utilities and configurations
│   ├── auth.ts                  # Authentication configuration
│   ├── auth-client.ts           # Client-side auth utilities
│   ├── get-session.ts           # Session management
│   ├── account-service.ts       # Account business logic
│   ├── validation.ts            # Form validation schemas
│   ├── config.ts                # App configuration
│   ├── email.ts                 # Email service
│   ├── password-strength.ts     # Password validation
│   ├── events.ts                # Event handling
│   └── utils.ts                 # General utilities
├── db/                          # Database layer
│   ├── index.ts                 # Database connection
│   └── schema.ts                # Database schema definitions
├── assets/                      # Static assets
└── types/                       # TypeScript type definitions
    └── financial.ts             # Financial domain types
```

## Test Structure (`tests/`)
```
tests/
├── api/                         # API endpoint tests
│   ├── accounts/                # Account API tests
│   └── dashboard/               # Dashboard API tests
├── components/                  # Component tests
│   ├── financial/               # Financial component tests
│   └── ui/                      # UI component tests
└── lib/                         # Utility and service tests
```

## Architecture Principles

### 1. Feature-Based Organization
- **Features** (`src/features/`) group related functionality together
- Each feature contains its own components, hooks, and utilities
- Promotes modularity and maintainability

### 2. Layered Architecture
- **Presentation Layer**: React components and pages
- **Business Logic Layer**: Custom hooks and services
- **Data Layer**: API services and database operations
- **Shared Layer**: Common utilities, constants, and types

### 3. Separation of Concerns
- **UI Components**: Focus only on presentation
- **Custom Hooks**: Handle data fetching and state management
- **Services**: Manage external API communication
- **Utilities**: Provide reusable helper functions

### 4. Reusable Components
- Components accept props instead of hard-coded data
- Common components are shared across features
- UI primitives provide consistent design system

### 5. Type Safety
- Comprehensive TypeScript coverage
- Domain-specific types in `src/types/`
- Proper typing for API responses and component props

### 6. Testing Strategy
- Consolidated test structure in `tests/` directory
- Tests organized by domain (api, components, lib)
- Covers both unit and integration scenarios

This structure supports enterprise-scale development with clear separation of concerns, maintainable code organization, and scalable patterns.
