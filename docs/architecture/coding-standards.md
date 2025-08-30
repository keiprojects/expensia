# Coding Standards

## Critical Rules
- **Type Sharing:** Define types in `src/types/` and import consistently
- **API Error Handling:** Standardized error responses with Zod validation  
- **Environment Variables:** Access through config objects, never direct `process.env`
- **Authentication Check:** All protected routes validate session first
- **Balance Calculations:** Use `AccountService` for consistency
- **Mobile Responsiveness:** Touch targets ≥44px, mobile-first design

## Error Handling Strategy
- **Unified Error Format:** Consistent API error structure with codes, messages, timestamps
- **Frontend Error Handling:** User-friendly messages with toast notifications
- **Backend Error Handling:** Proper HTTP status codes with detailed logging
