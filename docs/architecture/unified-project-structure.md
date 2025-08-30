# Unified Project Structure

```
expensia/
├── .github/                      # CI/CD workflows
├── public/                      # Static assets
├── src/                         # Main application source
│   ├── app/                     # Next.js App Router
│   │   ├── (auth)/              # Auth route group
│   │   ├── (dashboard)/         # Protected dashboard group
│   │   └── api/                 # Backend API routes
│   ├── components/              # Reusable UI components
│   ├── hooks/                   # Custom React hooks
│   ├── lib/                     # Utilities and configurations
│   ├── providers/               # React Context providers
│   └── types/                   # TypeScript type definitions
├── docs/                        # Documentation
├── drizzle/                     # Database configuration
├── .env.example                 # Environment template
├── components.json              # shadcn/ui configuration
├── package.json                 # Dependencies and scripts
└── README.md                    # Project documentation
```
