# Development Workflow

## Local Development Setup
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

## Development Commands
```bash
# Development
pnpm dev              # Start with Turbopack
pnpm db:studio        # Database management UI

# Build and test
pnpm build            # Production build
pnpm lint             # Code quality check
pnpm type-check       # TypeScript validation
```
