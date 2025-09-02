import { AccountService } from '../account-service';

// Mock fetch
global.fetch = jest.fn();
const mockFetch = fetch as jest.MockedFunction<typeof fetch>;

describe('AccountService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getUserAccounts', () => {
    it('fetches user accounts successfully', async () => {
      const mockAccounts = [
        {
          id: '1',
          name: 'Test Account',
          type: 'SAVINGS',
          initialBalance: '1000.00',
          description: 'Test description',
          includeInNetWorth: true,
          isActive: true,
          userId: 'user123',
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-02T00:00:00Z',
        },
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ accounts: mockAccounts }),
      } as Response);

      const result = await AccountService.getUserAccounts();

      expect(mockFetch).toHaveBeenCalledWith('/api/accounts', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      expect(result).toEqual(mockAccounts);
    });

    it('throws error when fetch fails', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Failed to fetch accounts' }),
      } as Response);

      await expect(AccountService.getUserAccounts()).rejects.toThrow(
        'Failed to fetch accounts'
      );
    });
  });

  describe('getAccount', () => {
    it('fetches single account successfully', async () => {
      const mockAccount = {
        id: '1',
        name: 'Test Account',
        type: 'SAVINGS',
        initialBalance: '1000.00',
        description: 'Test description',
        includeInNetWorth: true,
        isActive: true,
        userId: 'user123',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-02T00:00:00Z',
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ account: mockAccount }),
      } as Response);

      const result = await AccountService.getAccount('1');

      expect(mockFetch).toHaveBeenCalledWith('/api/accounts/1', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      expect(result).toEqual(mockAccount);
    });

    it('throws error when account not found', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Account not found' }),
      } as Response);

      await expect(AccountService.getAccount('1')).rejects.toThrow(
        'Account not found'
      );
    });
  });

  describe('createAccount', () => {
    it('creates account successfully', async () => {
      const accountData = {
        name: 'New Account',
        type: 'SAVINGS' as const,
        initialBalance: '1000.00',
        description: 'New account description',
        includeInNetWorth: true,
      };

      const mockResponse = {
        id: '123',
        ...accountData,
        isActive: true,
        userId: 'user123',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ account: mockResponse }),
      } as Response);

      const result = await AccountService.createAccount(accountData);

      expect(mockFetch).toHaveBeenCalledWith('/api/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(accountData),
      });
      expect(result).toEqual(mockResponse);
    });

    it('validates account type during creation', async () => {
      const accountData = {
        name: 'New Account',
        type: 'INVALID_TYPE' as never,
        initialBalance: '1000.00',
        description: 'New account description',
        includeInNetWorth: true,
      };

      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Invalid account type' }),
      } as Response);

      await expect(AccountService.createAccount(accountData)).rejects.toThrow(
        'Invalid account type'
      );
    });

    it('handles validation errors for required fields', async () => {
      const accountData = {
        name: '', // Empty name should fail validation
        type: 'SAVINGS' as const,
        initialBalance: '1000.00',
        description: 'Description',
        includeInNetWorth: true,
      };

      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Account name is required' }),
      } as Response);

      await expect(AccountService.createAccount(accountData)).rejects.toThrow(
        'Account name is required'
      );
    });
  });

  describe('updateAccount', () => {
    it('updates account successfully', async () => {
      const updateData = {
        name: 'Updated Account',
        description: 'Updated description',
        includeInNetWorth: false,
      };

      const mockResponse = {
        id: '123',
        type: 'SAVINGS',
        initialBalance: '1000.00',
        isActive: true,
        userId: 'user123',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-02T00:00:00Z',
        ...updateData,
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ account: mockResponse }),
      } as Response);

      const result = await AccountService.updateAccount('123', updateData);

      expect(mockFetch).toHaveBeenCalledWith('/api/accounts/123', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData),
      });
      expect(result).toEqual(mockResponse);
    });

    it('prevents updating immutable fields', async () => {
      const updateData = {
        name: 'Updated Account',
        type: 'CREDIT' as never, // Should not be allowed to update
        initialBalance: '2000.00', // Should not be allowed to update
      };

      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Cannot update account type or initial balance' }),
      } as Response);

      await expect(AccountService.updateAccount('123', updateData)).rejects.toThrow(
        'Cannot update account type or initial balance'
      );
    });
  });

  describe('deactivateAccount', () => {
    it('deactivates account successfully', async () => {
      const mockResponse = {
        id: '123',
        name: 'Test Account',
        type: 'SAVINGS',
        initialBalance: '1000.00',
        description: 'Test description',
        includeInNetWorth: true,
        isActive: false, // Should be false after deactivation
        userId: 'user123',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-02T00:00:00Z',
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ account: mockResponse }),
      } as Response);

      const result = await AccountService.deactivateAccount('123');

      expect(mockFetch).toHaveBeenCalledWith('/api/accounts/123/deactivate', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
      });
      expect(result).toEqual(mockResponse);
      expect(result.isActive).toBe(false);
    });

    it('throws error when deactivation fails', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Cannot deactivate account with transactions' }),
      } as Response);

      await expect(AccountService.deactivateAccount('123')).rejects.toThrow(
        'Cannot deactivate account with transactions'
      );
    });
  });

  describe('reactivateAccount', () => {
    it('reactivates account successfully', async () => {
      const mockResponse = {
        id: '123',
        name: 'Test Account',
        type: 'SAVINGS',
        initialBalance: '1000.00',
        description: 'Test description',
        includeInNetWorth: true,
        isActive: true, // Should be true after reactivation
        userId: 'user123',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-02T00:00:00Z',
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ account: mockResponse }),
      } as Response);

      const result = await AccountService.reactivateAccount('123');

      expect(mockFetch).toHaveBeenCalledWith('/api/accounts/123/reactivate', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
      });
      expect(result).toEqual(mockResponse);
      expect(result.isActive).toBe(true);
    });
  });

  describe('calculateAccountBalance', () => {
    it('calculates balance correctly', async () => {
      const mockBalance = {
        accountId: '123',
        currentBalance: '1500.00',
        availableBalance: '1400.00',
        lastCalculated: '2024-01-02T00:00:00Z',
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ balance: mockBalance }),
      } as Response);

      const result = await AccountService.calculateAccountBalance('123');

      expect(mockFetch).toHaveBeenCalledWith('/api/accounts/123/balance', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      expect(result).toEqual(mockBalance);
    });
  });

  describe('validateAccountData', () => {
    it('validates all supported account types', () => {
      const validTypes = ['REGULAR', 'CASH', 'SAVINGS', 'CREDIT', 'DEBT'];
      
      validTypes.forEach(type => {
        const accountData = {
          name: 'Test Account',
          type: type as 'REGULAR' | 'CASH' | 'SAVINGS' | 'CREDIT' | 'DEBT',
          initialBalance: '1000.00',
          description: 'Test description',
          includeInNetWorth: true,
        };
        
        expect(() => AccountService.validateAccountData(accountData)).not.toThrow();
      });
    });

    it('rejects invalid account types', () => {
      const accountData = {
        name: 'Test Account',
        type: 'INVALID' as never,
        initialBalance: '1000.00',
        description: 'Test description',
        includeInNetWorth: true,
      };
      
      expect(() => AccountService.validateAccountData(accountData)).toThrow();
    });

    it('validates required fields', () => {
      expect(() => AccountService.validateAccountData({
        name: '',
        type: 'SAVINGS' as const,
        initialBalance: '1000.00',
        description: 'Description',
        includeInNetWorth: true,
      })).toThrow('name');

      expect(() => AccountService.validateAccountData({
        name: 'Test',
        type: 'SAVINGS' as const,
        initialBalance: 'invalid',
        description: 'Description',
        includeInNetWorth: true,
      })).toThrow('balance');
    });
  });
});