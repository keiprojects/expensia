import { NextRequest } from 'next/server';
import { GET } from '../../../src/app/api/dashboard/summary/route';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { AccountService } from '@/lib/account-service';

// Type definitions for test mocks
type MockSession = {
  user: { id: string; name: string; email: string };
};

type MockDbQuery = {
  from: jest.Mock;
};

type MockDbWhereQuery = {
  where: jest.Mock;
};

type MockDbFromQuery = {
  from: jest.Mock<MockDbWhereQuery>;
};

type MockDbOrderByQuery = {
  orderBy: jest.Mock;
  limit: jest.Mock;
};

type MockDbTransactionQuery = {
  from: jest.Mock<{
    where: jest.Mock<MockDbOrderByQuery>;
  }>;
};

// Mock dependencies
jest.mock('@/lib/auth');
jest.mock('@/db');
jest.mock('@/lib/account-service');

const mockAuth = auth as jest.MockedFunction<typeof auth>;
const mockDb = db as jest.Mocked<typeof db>;
const mockAccountService = AccountService as jest.Mocked<typeof AccountService>;

describe('/api/dashboard/summary', () => {
  const mockUserId = 'user-123';
  const mockSession = {
    user: { id: mockUserId, name: 'John Doe', email: 'john@example.com' },
  };

  const mockAccounts = [
    {
      id: 'acc-1',
      name: 'Main Checking',
      type: 'REGULAR',
      initialBalance: '1000.00',
      description: null,
      includeInNetWorth: true,
      userId: mockUserId,
      isActive: true,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
    },
    {
      id: 'acc-2',
      name: 'Savings Account',
      type: 'SAVINGS',
      initialBalance: '5000.00',
      description: null,
      includeInNetWorth: true,
      userId: mockUserId,
      isActive: true,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
    },
  ];

  const mockTransactions = [
    {
      id: 'tx-1',
      date: new Date('2024-01-15'),
      description: 'Grocery Store',
      accountId: 'acc-1',
      amount: '75.50',
      type: 'debit',
      category: 'Groceries',
      accountName: 'Main Checking',
    },
    {
      id: 'tx-2',
      date: new Date('2024-01-14'),
      description: 'Salary Deposit',
      accountId: 'acc-1',
      amount: '3000.00',
      type: 'credit',
      category: 'Salary',
      accountName: 'Main Checking',
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock successful authentication
    mockAuth.mockResolvedValue(mockSession as MockSession);
    
    // Mock database queries
    mockDb.select.mockReturnValue({
      from: jest.fn().mockReturnValue({
        where: jest.fn().mockResolvedValue(mockAccounts),
      }),
    } as MockDbQuery);

    // Mock AccountService
    mockAccountService.calculateRealTimeBalance.mockResolvedValue(1000);
  });

  describe('Authentication', () => {
    it('returns 401 when user is not authenticated', async () => {
      mockAuth.mockResolvedValue(null);
      
      const request = new NextRequest('http://localhost:3000/api/dashboard/summary');
      const response = await GET(request);
      
      expect(response.status).toBe(401);
      const data = await response.json();
      expect(data).toEqual({ error: 'Unauthorized' });
    });

    it('returns 401 when user session has no ID', async () => {
      mockAuth.mockResolvedValue({ user: {} as { id?: string } });
      
      const request = new NextRequest('http://localhost:3000/api/dashboard/summary');
      const response = await GET(request);
      
      expect(response.status).toBe(401);
      const data = await response.json();
      expect(data).toEqual({ error: 'Unauthorized' });
    });
  });

  describe('Data Fetching', () => {
    it('fetches dashboard data successfully with default perspective', async () => {
      // Mock database queries
      const mockSelectQuery = {
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockResolvedValue(mockAccounts),
        }),
      };
      mockDb.select.mockReturnValue(mockSelectQuery as MockDbFromQuery);

      // Mock transaction query with leftJoin
      const mockTransactionQuery = {
        from: jest.fn().mockReturnValue({
          leftJoin: jest.fn().mockReturnValue({
            where: jest.fn().mockReturnValue({
              orderBy: jest.fn().mockReturnValue({
                limit: jest.fn().mockResolvedValue(mockTransactions),
              }),
            }),
          }),
        }),
      };
      mockDb.select.mockReturnValueOnce(mockSelectQuery as MockDbFromQuery); // For accounts query
      mockDb.select.mockReturnValueOnce({
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockReturnValue({
            orderBy: jest.fn().mockReturnValue({
              limit: jest.fn().mockResolvedValue([{ date: new Date('2024-01-15') }]),
            }),
          }),
        }),
      } as MockDbFromQuery); // For last transaction date query
      mockDb.select.mockReturnValueOnce(mockTransactionQuery as MockDbTransactionQuery); // For recent transactions query

      mockAccountService.calculateRealTimeBalance
        .mockResolvedValueOnce(1250.50) // Main Checking
        .mockResolvedValueOnce(5000.00); // Savings

      const request = new NextRequest('http://localhost:3000/api/dashboard/summary');
      const response = await GET(request);
      
      expect(response.status).toBe(200);
      
      const data = await response.json();
      expect(data).toMatchObject({
        totalBalance: expect.any(Number),
        balanceByType: expect.objectContaining({
          REGULAR: expect.any(Number),
          CASH: expect.any(Number),
          SAVINGS: expect.any(Number),
          CREDIT: expect.any(Number),
          DEBT: expect.any(Number),
        }),
        accountSummaries: expect.arrayContaining([
          expect.objectContaining({
            id: expect.any(String),
            name: expect.any(String),
            type: expect.any(String),
            currentBalance: expect.any(Number),
          }),
        ]),
        recentActivity: expect.any(Array),
        perspective: 'netWorth',
        balanceVisibility: true,
      });
    });

    it('handles custom perspective parameter', async () => {
      // Mock database queries with minimal setup for perspective test
      mockDb.select.mockReturnValue({
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockResolvedValue([]),
        }),
      } as MockDbFromQuery);

      const request = new NextRequest('http://localhost:3000/api/dashboard/summary?perspective=liquidAssets');
      const response = await GET(request);
      
      expect(response.status).toBe(200);
      
      const data = await response.json();
      expect(data.perspective).toBe('liquidAssets');
    });

    it('calculates balance by account type correctly', async () => {
      // Setup mocks for balance calculation test
      const mockAccountsQuery = {
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockResolvedValue(mockAccounts),
        }),
      };
      mockDb.select.mockReturnValue(mockAccountsQuery as MockDbFromQuery);

      mockAccountService.calculateRealTimeBalance
        .mockResolvedValueOnce(1250.50) // REGULAR account
        .mockResolvedValueOnce(5000.00); // SAVINGS account

      const request = new NextRequest('http://localhost:3000/api/dashboard/summary');
      const response = await GET(request);
      
      expect(response.status).toBe(200);
      
      const data = await response.json();
      expect(data.balanceByType.REGULAR).toBe(1250.50);
      expect(data.balanceByType.SAVINGS).toBe(5000.00);
      expect(data.balanceByType.CASH).toBe(0);
      expect(data.balanceByType.CREDIT).toBe(0);
      expect(data.balanceByType.DEBT).toBe(0);
    });
  });

  describe('Balance Calculations', () => {
    it('calculates net worth perspective correctly', async () => {
      const mixedAccounts = [
        { ...mockAccounts[0], type: 'REGULAR' }, // Asset
        { ...mockAccounts[1], type: 'SAVINGS' }, // Asset
        { ...mockAccounts[0], id: 'acc-3', type: 'DEBT' }, // Liability
      ];

      mockDb.select.mockReturnValue({
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockResolvedValue(mixedAccounts),
        }),
      } as MockDbFromQuery);

      mockAccountService.calculateRealTimeBalance
        .mockResolvedValueOnce(1000) // REGULAR
        .mockResolvedValueOnce(5000) // SAVINGS
        .mockResolvedValueOnce(2000); // DEBT (liability)

      const request = new NextRequest('http://localhost:3000/api/dashboard/summary?perspective=netWorth');
      const response = await GET(request);
      
      expect(response.status).toBe(200);
      
      const data = await response.json();
      // Net worth = Assets (1000 + 5000) - Debts (2000) = 4000
      expect(data.totalBalance).toBe(4000);
    });

    it('calculates liquid assets perspective correctly', async () => {
      mockDb.select.mockReturnValue({
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockResolvedValue(mockAccounts),
        }),
      } as MockDbFromQuery);

      mockAccountService.calculateRealTimeBalance
        .mockResolvedValueOnce(1000) // REGULAR
        .mockResolvedValueOnce(5000); // SAVINGS

      const request = new NextRequest('http://localhost:3000/api/dashboard/summary?perspective=liquidAssets');
      const response = await GET(request);
      
      expect(response.status).toBe(200);
      
      const data = await response.json();
      // Liquid assets = REGULAR + CASH + SAVINGS = 1000 + 0 + 5000 = 6000
      expect(data.totalBalance).toBe(6000);
    });

    it('excludes accounts not included in net worth when appropriate', async () => {
      const accountsWithNetWorthFlag = [
        { ...mockAccounts[0], includeInNetWorth: true },
        { ...mockAccounts[1], includeInNetWorth: false }, // Excluded
      ];

      mockDb.select.mockReturnValue({
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockResolvedValue(accountsWithNetWorthFlag),
        }),
      } as MockDbFromQuery);

      mockAccountService.calculateRealTimeBalance
        .mockResolvedValueOnce(1000) // Included
        .mockResolvedValueOnce(5000); // Excluded

      const request = new NextRequest('http://localhost:3000/api/dashboard/summary?perspective=netWorth');
      const response = await GET(request);
      
      expect(response.status).toBe(200);
      
      const data = await response.json();
      // Only the first account should be included in net worth calculation
      expect(data.totalBalance).toBe(1000);
    });
  });

  describe('Recent Activity', () => {
    it('fetches and formats recent transactions correctly', async () => {
      // Mock the complex query for recent transactions
      mockDb.select
        .mockReturnValueOnce({ // accounts query
          from: jest.fn().mockReturnValue({
            where: jest.fn().mockResolvedValue([]),
          }),
        } as MockDbTransactionQuery)
        .mockReturnValueOnce({ // recent transactions query
          from: jest.fn().mockReturnValue({
            leftJoin: jest.fn().mockReturnValue({
              where: jest.fn().mockReturnValue({
                orderBy: jest.fn().mockReturnValue({
                  limit: jest.fn().mockResolvedValue(mockTransactions),
                }),
              }),
            }),
          }),
        } as MockDbFromQuery);

      const request = new NextRequest('http://localhost:3000/api/dashboard/summary');
      const response = await GET(request);
      
      expect(response.status).toBe(200);
      
      const data = await response.json();
      expect(data.recentActivity).toHaveLength(2);
      expect(data.recentActivity[0]).toMatchObject({
        id: 'tx-1',
        description: 'Grocery Store',
        accountName: 'Main Checking',
        amount: 75.50,
        type: 'EXPENSE', // debit -> EXPENSE
        category: 'Groceries',
      });
      expect(data.recentActivity[1]).toMatchObject({
        id: 'tx-2',
        description: 'Salary Deposit',
        accountName: 'Main Checking',
        amount: 3000.00,
        type: 'INCOME', // credit -> INCOME
        category: 'Salary',
      });
    });

    it('truncates long transaction descriptions', async () => {
      const longDescriptionTransactions = [{
        ...mockTransactions[0],
        description: 'This is a very long transaction description that should be truncated at 40 characters',
      }];

      mockDb.select
        .mockReturnValueOnce({ // accounts query
          from: jest.fn().mockReturnValue({
            where: jest.fn().mockResolvedValue([]),
          }),
        } as MockDbTransactionQuery)
        .mockReturnValueOnce({ // transactions query
          from: jest.fn().mockReturnValue({
            leftJoin: jest.fn().mockReturnValue({
              where: jest.fn().mockReturnValue({
                orderBy: jest.fn().mockReturnValue({
                  limit: jest.fn().mockResolvedValue(longDescriptionTransactions),
                }),
              }),
            }),
          }),
        } as MockDbFromQuery);

      const request = new NextRequest('http://localhost:3000/api/dashboard/summary');
      const response = await GET(request);
      
      expect(response.status).toBe(200);
      
      const data = await response.json();
      expect(data.recentActivity[0].description).toBe('This is a very long transaction descrip...');
      expect(data.recentActivity[0].description.length).toBeLessThanOrEqual(43); // 40 + "..."
    });
  });

  describe('Error Handling', () => {
    it('handles database errors gracefully', async () => {
      mockDb.select.mockReturnValue({
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockRejectedValue(new Error('Database connection failed')),
        }),
      } as MockDbFromQuery);

      const request = new NextRequest('http://localhost:3000/api/dashboard/summary');
      const response = await GET(request);
      
      expect(response.status).toBe(500);
      
      const data = await response.json();
      expect(data).toEqual({ error: 'Failed to load dashboard summary' });
    });

    it('handles account service errors gracefully', async () => {
      mockDb.select.mockReturnValue({
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockResolvedValue(mockAccounts),
        }),
      } as MockDbFromQuery);

      mockAccountService.calculateRealTimeBalance.mockRejectedValue(
        new Error('Balance calculation failed')
      );

      const request = new NextRequest('http://localhost:3000/api/dashboard/summary');
      const response = await GET(request);
      
      expect(response.status).toBe(500);
      
      const data = await response.json();
      expect(data).toEqual({ error: 'Failed to load dashboard summary' });
    });
  });

  describe('Data Validation', () => {
    it('returns properly formatted decimal values', async () => {
      mockDb.select.mockReturnValue({
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockResolvedValue(mockAccounts.slice(0, 1)),
        }),
      } as MockDbFromQuery);

      // Return a balance with many decimal places
      mockAccountService.calculateRealTimeBalance.mockResolvedValue(1234.56789);

      const request = new NextRequest('http://localhost:3000/api/dashboard/summary');
      const response = await GET(request);
      
      expect(response.status).toBe(200);
      
      const data = await response.json();
      // Should be rounded to 2 decimal places
      expect(data.totalBalance).toBe(1234.57);
      expect(data.accountSummaries[0].currentBalance).toBe(1234.56789); // Individual balances keep precision
    });

    it('handles invalid perspective parameter gracefully', async () => {
      mockDb.select.mockReturnValue({
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockResolvedValue([]),
        }),
      } as MockDbFromQuery);

      const request = new NextRequest('http://localhost:3000/api/dashboard/summary?perspective=invalid');
      const response = await GET(request);
      
      expect(response.status).toBe(200);
      
      const data = await response.json();
      // Should default to 'netWorth'
      expect(data.perspective).toBe('netWorth');
    });
  });
});