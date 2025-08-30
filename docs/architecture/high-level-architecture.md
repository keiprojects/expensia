# High Level Architecture

## Technical Summary

Expensia employs a modern **Jamstack serverless architecture** deployed on Vercel with Next.js 15 App Router, delivering a privacy-first financial management platform through static generation and edge-optimized API routes. The frontend leverages React 18+ with TypeScript for type-safe financial calculations, while the backend utilizes serverless functions with Neon PostgreSQL for scalable data persistence and Better Auth for secure session management. Key integration points include **REST API routes with shared TypeScript interfaces** for type safety between frontend and backend, Drizzle ORM for type-safe database operations, and Resend for transactional emails, all orchestrated through a monorepo structure that ensures consistent data models across the entire stack. This architecture achieves the PRD's goals of complete data privacy (zero external API integrations), sub-2-second page loads, and enterprise-level reliability while maintaining the simplicity needed for rapid 6-month development cycles.

## Platform and Infrastructure Choice

**Platform:** Vercel (Frontend + API Routes) + Neon PostgreSQL (Database)
**Key Services:** Vercel Edge Functions, Neon Serverless Postgres, Resend Email API, Better Auth
**Deployment Host and Regions:** Vercel Global Edge Network (auto-optimized), Neon US-East primary with read replicas

## Repository Structure

**Structure:** Monorepo with Next.js App Router structure
**Monorepo Tool:** Built-in Next.js workspace (no external tool needed)
**Package Organization:** Feature-based organization with shared types and utilities

## High Level Architecture Diagram

```mermaid
graph TD
    A[User Browser] --> B[Vercel CDN/Edge]
    B --> C[Next.js App Router]
    C --> D[React Frontend]
    C --> E[API Routes /api]
    
    D --> F[Better Auth Client]
    D --> G[API Client Service Layer]
    
    E --> H[Better Auth Server]
    E --> I[REST API Controllers]
    E --> J[Drizzle ORM]
    
    F --> H
    G --> I
    
    J --> K[Neon PostgreSQL]
    H --> L[Resend Email API]
    
    M[GitHub Repository] --> N[Vercel CI/CD]
    N --> B
    
    subgraph "Vercel Infrastructure"
        B
        C
        D
        E
    end
    
    subgraph "External Services"
        K
        L
    end
```

## Architectural Patterns

- **Jamstack Architecture:** Static site generation with serverless APIs - _Rationale:_ Optimal performance and security for financial data while maintaining scalability
- **Component-Based UI:** Reusable React components with TypeScript - _Rationale:_ Maintainability and type safety across complex financial interfaces
- **Repository Pattern:** Abstract data access through Drizzle ORM - _Rationale:_ Enables testing and future database migration flexibility
- **REST API Pattern:** Traditional HTTP endpoints with shared TypeScript interfaces - _Rationale:_ Simple, well-understood approach with excellent tooling and debugging support
- **Service Layer Pattern:** Frontend API client abstraction - _Rationale:_ Centralized API communication with consistent error handling and type safety
- **Server Components Pattern:** Next.js App Router server-side rendering - _Rationale:_ Improved performance and SEO while reducing client-side JavaScript
- **Edge-First Computing:** Serverless functions with global distribution - _Rationale:_ Sub-2-second response times worldwide with automatic scaling
