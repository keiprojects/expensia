# 🏗️ Project Structure Quick Reference

This is a quick reference for the Expensia project structure. For detailed documentation, see [`docs/architecture/unified-project-structure.md`](./docs/architecture/unified-project-structure.md).

## 📁 Key Directories

### 🎯 Features (`src/features/`)
Feature-based modules that group related functionality:
```
src/features/
├── accounts/           # Account management
├── dashboard/          # Dashboard overview
└── transactions/       # Transaction management (future)
```

### 🔄 Shared (`src/shared/`)
Cross-cutting concerns used across features:
```
src/shared/
├── hooks/              # Custom React hooks (useApi, useAccounts, useDashboard)
├── services/           # API service layer
├── utils/              # Formatting utilities
└── constants/          # Financial constants and configurations
```

### 🧩 Components (`src/components/`)
UI components organized by purpose:
```
src/components/
├── common/             # Reusable components (LoadingSpinner, ErrorMessage)
├── ui/                 # shadcn/ui primitives
├── auth/               # Authentication components
├── financial/          # Legacy financial components
└── layout/             # Layout components
```

### 🧪 Tests (`tests/`)
Consolidated test structure:
```
tests/
├── api/                # API endpoint tests
├── components/         # Component tests
└── lib/                # Utility tests
```

## 🚀 Quick Start Patterns

### Import Conventions
```typescript
// Feature components
import { AccountCard } from '@/features/accounts/components/account-card';

// Shared utilities
import { useAccounts } from '@/shared/hooks';
import { formatters } from '@/shared/utils';

// Common components
import { LoadingSpinner, ErrorMessage } from '@/components/common';

// UI primitives
import { Button } from '@/components/ui/button';
```

### Creating New Features
1. Create feature directory: `src/features/your-feature/`
2. Add components: `src/features/your-feature/components/`
3. Add feature-specific hooks: `src/features/your-feature/hooks/`
4. Export via barrel files: `src/features/your-feature/index.ts`

### Adding Reusable Components
1. Create in `src/components/common/`
2. Accept props for data (no hard-coded values)
3. Add to barrel export: `src/components/common/index.ts`
4. Write tests in `tests/components/`

### Custom Hooks Pattern
```typescript
// src/shared/hooks/use-your-feature.ts
export function useYourFeature() {
  const { data, loading, error, execute } = useApi(apiCall);
  
  return {
    data,
    loading,
    error,
    refetch: execute,
  };
}
```

## 📋 Development Guidelines

### ✅ Do
- Group related functionality in features
- Use shared hooks for data fetching
- Create reusable, prop-driven components
- Write tests in the consolidated structure
- Use barrel exports for clean imports

### ❌ Don't
- Hard-code data in components
- Scatter tests throughout the codebase
- Mix business logic with UI components
- Create deeply nested component hierarchies
- Skip TypeScript types

## 🔗 Related Documentation
- [Complete Structure Guide](./docs/architecture/unified-project-structure.md)
- [Main Architecture Document](./docs/architecture.md)
- [Coding Standards](./docs/architecture/coding-standards.md)
- [Tech Stack](./docs/architecture/tech-stack.md)