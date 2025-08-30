# Backend Architecture

## Function Organization (Serverless)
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

## Data Access Layer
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
