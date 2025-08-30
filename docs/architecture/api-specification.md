# API Specification

## REST API Specification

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
