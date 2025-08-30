# Deployment Architecture

## Deployment Strategy
- **Platform:** Vercel with automatic deployment from Git
- **Environment:** Production, Preview (PR branches), Development (local)
- **Database:** Neon PostgreSQL with automatic backups and branching

## CI/CD Pipeline
- **Lint & Type Check:** ESLint + TypeScript validation on all commits
- **Preview Deployments:** Automatic preview URLs for pull requests
- **Production Deployment:** Automatic deployment on main branch merges
