# Tech Stack

| Category | Technology | Version | Purpose | Rationale |
|----------|------------|---------|---------|-----------|
| Frontend Language | TypeScript | ^5 | Type-safe development across entire stack | Prevents financial calculation errors and provides excellent developer experience |
| Frontend Framework | Next.js | 15.5.2 | Full-stack React framework with App Router | Latest version with Turbopack for fastest development builds |
| Frontend Runtime | React | 19.1.0 | UI library with server components | Latest stable version with concurrent features |
| UI Component Library | shadcn/ui + Radix UI | Multiple Radix packages | Pre-built accessible components with shadcn/ui design system | Copy-paste components with full customization, built on Radix primitives for WCAG AA compliance |
| CSS Framework | Tailwind CSS | ^4 | Utility-first styling system | Latest version with modern CSS features, perfect integration with shadcn/ui |
| Component Utilities | class-variance-authority | ^0.7.1 | Component variant management for shadcn/ui | Type-safe component variants and styling composition |
| Utility Functions | clsx + tailwind-merge | ^2.1.1 + ^3.3.1 | Conditional classes and Tailwind conflict resolution | Essential for shadcn/ui component styling patterns |
| State Management | React Built-in | 19.1.0 (useState, useReducer, Context) | Native React state management | Sufficient for financial app complexity without external dependencies |
| Backend Language | TypeScript | ^5 | Type-safe server-side development | Consistent language across full stack |
| Backend Framework | Next.js API Routes | 15.5.2 | Serverless API endpoints | Integrated with frontend, zero configuration needed |
| API Style | REST | Native HTTP | Traditional HTTP endpoints with JSON | Simple, debuggable, well-understood approach |
| Database | Neon PostgreSQL | @neondatabase/serverless ^1.0.1 | Serverless PostgreSQL database | Auto-scaling, branching, and excellent developer experience |
| Database ORM | Drizzle ORM | ^0.44.5 | Type-safe database operations | Perfect TypeScript integration with excellent performance |
| Database Migrations | Drizzle Kit | ^0.31.4 | Database schema migrations | Integrated with Drizzle ORM for seamless schema management |
| Authentication | Better Auth | ^1.3.7 | Secure authentication and session management | Modern auth solution with excellent TypeScript support |
| Email Service | Resend | ^6.0.2 | Transactional email delivery | Developer-friendly API for verification emails |
| Validation | Zod | ^4.1.5 | Runtime type validation and parsing | Type-safe validation for API inputs and forms |
| Icons | Tabler Icons | ^3.34.1 | Comprehensive icon library | Consistent iconography with React components |
| Data Tables | TanStack Table | ^8.21.3 | Powerful table/grid component | Advanced sorting, filtering for transaction management |
| Charts | Recharts | 2.15.4 | React charting library | Financial data visualization and reporting |
| Drag & Drop | DND Kit | ^6.3.1 + utilities | Accessible drag and drop | Category management and UI customization |
| Theme Management | next-themes | ^0.4.6 | Dark/light mode support | User preference management |
| Notifications | Sonner | ^2.0.7 | Toast notifications | User feedback for financial operations |
| Mobile Drawer | Vaul | ^1.1.2 | Mobile-optimized drawer component | Enhanced mobile UX for financial forms and details |
| Build Tool | Next.js (Turbopack) | 15.5.2 | Fast Rust-based bundler | Fastest development builds and hot reloading |
| Linting | ESLint | ^9 | Code quality and consistency | Latest version with Next.js integration |
| Deployment | Vercel | N/A | Serverless deployment platform | Native Next.js integration and global CDN |
| CI/CD | Vercel | N/A | Automated deployment from Git | Zero-configuration continuous deployment |
