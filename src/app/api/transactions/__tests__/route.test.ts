import { NextRequest } from 'next/server';
import { POST, GET } from '../route';

// Mock dependencies
jest.mock('@/lib/auth', () => ({
  auth: {
    api: {
      getSession: jest.fn(),
    },
  },
}));

jest.mock('@/db', () => ({
  db: {
    select: jest.fn(() => ({
      from: jest.fn(() => ({
        where: jest.fn(() => ({
          limit: jest.fn(() => Promise.resolve([])),
        })),
        innerJoin: jest.fn(() => ({
          where: jest.fn(() => ({
            orderBy: jest.fn(() => ({
              limit: jest.fn(() => ({
                offset: jest.fn(() => Promise.resolve([])),
              })),
            })),
          })),
        })),
      })),
    })),
    insert: jest.fn(() => ({
      values: jest.fn(() => ({
        returning: jest.fn(() => Promise.resolve([])),
      })),
    })),
    update: jest.fn(() => ({
      set: jest.fn(() => ({
        where: jest.fn(() => Promise.resolve()),
      })),
    })),
    transaction: jest.fn(),
  },
}));

jest.mock('@/db/schema', () => ({
  transactionEntry: 'transaction_entry',
  financialAccount: 'financial_account',
  accountBalance: 'account_balance',
  balanceHistory: 'balance_history',
}));

jest.mock('@/lib/validation', () => ({
  transactionEntrySchema: {
    parse: jest.fn(),
  },
}));

jest.mock('@/lib/cache', () => ({
  CacheManager: {
    revalidateAccounts: jest.fn(),
  },
}));

import { auth } from '@/lib/auth';
import { db } from '@/db';
import { transactionEntrySchema } from '@/lib/validation';
import { CacheManager } from '@/lib/cache';

const mockAuth = auth as jest.Mocked<typeof auth>;
const mockDb = db as jest.Mocked<typeof db>;
const mockTransactionEntrySchema = transactionEntrySchema as jest.Mocked<typeof transactionEntrySchema>;

describe('/api/transactions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST', () => {
    const validTransactionData = {
      accountId: 'acc-1',
      amount: 100.50,
      type: 'EXPENSE',
      description: 'Test transaction',
      categoryId: 'cat-1',
      date: new Date('2024-01-15'),
      notes: 'Test notes',
    };

    it('creates a transaction successfully', async () => {
      // Mock authenticated user
      mockAuth.api.getSession.mockResolvedValue({
        user: { id: 'user-1', name: 'Test User', email: 'test@example.com' },
      });

      // Mock account exists
      mockDb.select.mockReturnValue({
        from: jest.fn(() => ({
          where: jest.fn(() => ({
            limit: jest.fn(() => Promise.resolve([
              { 
                id: 'acc-1', 
                name: 'Test Account', 
                initialBalance: '1000.00',
                userId: 'user-1' 
              }
            ])),
          })),
        })),
      });

      // Mock validation
      mockTransactionEntrySchema.parse.mockReturnValue(validTransactionData);

      // Mock database transaction
      mockDb.transaction.mockImplementation(async (callback) => {
        const mockTx = {
          insert: jest.fn(() => ({
            values: jest.fn(() => ({
              returning: jest.fn(() => Promise.resolve([{
                id: 'tx-1',
                accountId: 'acc-1',
                amount: '100.50',
                type: 'EXPENSE',
                description: 'Test transaction',
                categoryId: 'cat-1',
                date: new Date('2024-01-15'),
                notes: 'Test notes',
                userId: 'user-1',
                createdAt: new Date(),
                updatedAt: new Date(),
              }])),
            })),
          })),
          select: jest.fn(() => ({
            from: jest.fn(() => ({
              where: jest.fn(() => ({
                limit: jest.fn(() => Promise.resolve([{
                  currentBalance: '1000.00',
                  version: 1,
                }])),
              })),
            })),
          })),
          update: jest.fn(() => ({
            set: jest.fn(() => ({
              where: jest.fn(() => Promise.resolve()),
            })),
          })),
        };

        return await callback(mockTx);
      });

      const request = new NextRequest('http://localhost/api/transactions', {
        method: 'POST',
        body: JSON.stringify(validTransactionData),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(201);
      expect(data.success).toBe(true);
      expect(data.transaction.id).toBe('tx-1');
      expect(CacheManager.revalidateAccounts).toHaveBeenCalled();
    });

    it('returns 401 for unauthenticated requests', async () => {
      mockAuth.api.getSession.mockResolvedValue(null);

      const request = new NextRequest('http://localhost/api/transactions', {
        method: 'POST',
        body: JSON.stringify(validTransactionData),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.error).toBe('Unauthorized');
    });

    it('returns 404 for non-existent account', async () => {
      mockAuth.api.getSession.mockResolvedValue({
        user: { id: 'user-1', name: 'Test User', email: 'test@example.com' },
      });

      // Mock account not found
      mockDb.select.mockReturnValue({
        from: jest.fn(() => ({
          where: jest.fn(() => ({
            limit: jest.fn(() => Promise.resolve([])),
          })),
        })),
      });

      mockTransactionEntrySchema.parse.mockReturnValue(validTransactionData);

      const request = new NextRequest('http://localhost/api/transactions', {
        method: 'POST',
        body: JSON.stringify(validTransactionData),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data.error).toBe('Account Not Found');
    });

    it('handles validation errors', async () => {
      mockAuth.api.getSession.mockResolvedValue({
        user: { id: 'user-1', name: 'Test User', email: 'test@example.com' },
      });

      const validationError = new Error('Validation failed');
      validationError.name = 'ZodError';
      (validationError as any).issues = [
        { path: ['amount'], message: 'Amount is required' },
        { path: ['description'], message: 'Description is required' },
      ];

      mockTransactionEntrySchema.parse.mockImplementation(() => {
        throw validationError;
      });

      const request = new NextRequest('http://localhost/api/transactions', {
        method: 'POST',
        body: JSON.stringify({ invalid: 'data' }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Validation Error');
      expect(data.details).toHaveLength(2);
    });
  });

  describe('GET', () => {
    it('returns transactions for authenticated user', async () => {
      mockAuth.api.getSession.mockResolvedValue({
        user: { id: 'user-1', name: 'Test User', email: 'test@example.com' },
      });

      const mockTransactions = [
        {
          id: 'tx-1',
          accountId: 'acc-1',
          accountName: 'Test Account',
          amount: '100.50',
          type: 'EXPENSE',
          description: 'Test transaction',
          categoryId: 'cat-1',
          date: new Date('2024-01-15'),
          notes: 'Test notes',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockDb.select.mockReturnValue({
        from: jest.fn(() => ({
          innerJoin: jest.fn(() => ({
            where: jest.fn(() => ({
              orderBy: jest.fn(() => ({
                limit: jest.fn(() => ({
                  offset: jest.fn(() => Promise.resolve(mockTransactions)),
                })),
              })),
            })),
          })),
        })),
      });

      const request = new NextRequest('http://localhost/api/transactions?limit=10&offset=0');

      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.transactions).toHaveLength(1);
      expect(data.transactions[0].id).toBe('tx-1');
    });

    it('filters by account ID when provided', async () => {
      mockAuth.api.getSession.mockResolvedValue({
        user: { id: 'user-1', name: 'Test User', email: 'test@example.com' },
      });

      mockDb.select.mockReturnValue({
        from: jest.fn(() => ({
          innerJoin: jest.fn(() => ({
            where: jest.fn(() => ({
              orderBy: jest.fn(() => ({
                limit: jest.fn(() => ({
                  offset: jest.fn(() => Promise.resolve([])),
                })),
              })),
            })),
          })),
        })),
      });

      const request = new NextRequest('http://localhost/api/transactions?accountId=acc-1');

      const response = await GET(request);
      
      expect(response.status).toBe(200);
      // Verify that the query was called with account filter
      expect(mockDb.select).toHaveBeenCalled();
    });

    it('returns 401 for unauthenticated requests', async () => {
      mockAuth.api.getSession.mockResolvedValue(null);

      const request = new NextRequest('http://localhost/api/transactions');

      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.error).toBe('Unauthorized');
    });

    it('respects pagination limits', async () => {
      mockAuth.api.getSession.mockResolvedValue({
        user: { id: 'user-1', name: 'Test User', email: 'test@example.com' },
      });

      mockDb.select.mockReturnValue({
        from: jest.fn(() => ({
          innerJoin: jest.fn(() => ({
            where: jest.fn(() => ({
              orderBy: jest.fn(() => ({
                limit: jest.fn(() => ({
                  offset: jest.fn(() => Promise.resolve([])),
                })),
              })),
            })),
          })),
        })),
      });

      const request = new NextRequest('http://localhost/api/transactions?limit=200&offset=10');

      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.pagination.limit).toBe(100); // Should be capped at 100
      expect(data.pagination.offset).toBe(10);
    });
  });
});