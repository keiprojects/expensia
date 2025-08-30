# Technical Assumptions

## Repository Structure: Monorepo

Single repository architecture with clear separation between frontend components, API routes, database schemas, and shared type definitions. Centralized types file ensures consistency across frontend and backend operations while maintaining development efficiency for the single developer/small team constraint.

## Service Architecture

**Serverless-first approach** using Next.js 15 with App Router architecture handling all backend logic through API routes. Stateless operations optimized for scaling with edge-optimized static asset delivery. Zero external API integrations maintain privacy principles while requiring self-contained implementation of all financial calculations and analytics.

## Testing Requirements

**Unit + Integration testing** with comprehensive coverage for financial calculations and balance operations. Type-safe architecture with TypeScript 5.0+ provides compile-time error prevention, supplemented by runtime testing for critical financial operations. Manual testing convenience methods for complex multi-account scenarios and mobile-responsive verification.

## Additional Technical Assumptions and Requests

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
