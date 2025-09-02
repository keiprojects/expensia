import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { TransactionEntryForm } from '../transaction-entry-form';

// Mock dependencies
jest.mock('sonner');
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    refresh: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
  }),
}));

// Mock fetch
global.fetch = jest.fn();
const mockFetch = global.fetch as jest.MockedFunction<typeof fetch>;

// Mock localStorage
const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
});

const mockAccounts = {
  accounts: {
    REGULAR: [
      {
        id: 'acc-1',
        name: 'Checking Account',
        type: 'REGULAR',
        balance: '1000.00',
        initialBalance: '1000.00',
        description: 'Main checking',
        isActive: true,
        includeInNetWorth: true,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      },
    ],
    SAVINGS: [
      {
        id: 'acc-2',
        name: 'Savings Account',
        type: 'SAVINGS',
        balance: '5000.00',
        initialBalance: '5000.00',
        description: 'Emergency fund',
        isActive: true,
        includeInNetWorth: true,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      },
    ],
  },
};

const mockCategories = {
  categories: [
    {
      id: 'cat-1',
      name: 'Food & Dining',
      color: '#EF4444',
      isSystem: true,
      transactionCount: 0,
      children: [
        {
          id: 'cat-2',
          name: 'Groceries',
          color: '#EF4444',
          isSystem: true,
          transactionCount: 0,
          children: [],
        },
      ],
    },
  ],
};

describe('TransactionEntryForm', () => {
  const user = userEvent.setup();

  beforeEach(() => {
    jest.clearAllMocks();
    mockLocalStorage.getItem.mockReturnValue(null);
    
    // Mock successful API responses
    mockFetch.mockImplementation((url) => {
      if (url === '/api/accounts') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockAccounts),
        } as Response);
      }
      if (url === '/api/categories?hierarchical=true') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockCategories),
        } as Response);
      }
      return Promise.resolve({
        ok: false,
        json: () => Promise.resolve({}),
      } as Response);
    });
  });

  it('renders transaction entry form', async () => {
    render(<TransactionEntryForm />);

    expect(screen.getByText('New Transaction')).toBeInTheDocument();
    expect(screen.getByLabelText(/account/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/amount/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/date/i)).toBeInTheDocument();

    // Wait for accounts and categories to load
    await waitFor(() => {
      expect(screen.queryByText('Loading accounts...')).not.toBeInTheDocument();
    });
  });

  it('loads accounts and categories on mount', async () => {
    render(<TransactionEntryForm />);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/accounts');
      expect(mockFetch).toHaveBeenCalledWith('/api/categories?hierarchical=true');
    });
  });

  it('validates required fields', async () => {
    render(<TransactionEntryForm />);

    // Wait for form to load
    await waitFor(() => {
      expect(screen.queryByText('Loading accounts...')).not.toBeInTheDocument();
    });

    // Try to submit without filling required fields
    const submitButton = screen.getByRole('button', { name: /create transaction/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Please fix the form errors');
    });
  });

  it('updates balance preview when amount and account change', async () => {
    render(<TransactionEntryForm />);

    // Wait for form to load
    await waitFor(() => {
      expect(screen.queryByText('Loading accounts...')).not.toBeInTheDocument();
    });

    // Select account
    const accountSelect = screen.getByRole('combobox');
    await user.click(accountSelect);
    
    // Find and select the checking account
    const checkingOption = screen.getByText('Checking Account');
    await user.click(checkingOption);

    // Enter amount
    const amountInput = screen.getByLabelText(/amount/i);
    await user.clear(amountInput);
    await user.type(amountInput, '100');

    // Enter description
    const descriptionInput = screen.getByLabelText(/description/i);
    await user.type(descriptionInput, 'Test transaction');

    // Should show balance preview
    await waitFor(() => {
      expect(screen.getByText('Balance Preview')).toBeInTheDocument();
      expect(screen.getByText('$1000.00')).toBeInTheDocument(); // Current balance
    });
  });

  it('submits transaction successfully', async () => {
    const mockOnSuccess = jest.fn();
    
    // Mock successful transaction creation
    mockFetch.mockImplementation((url) => {
      if (url === '/api/accounts') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockAccounts),
        } as Response);
      }
      if (url === '/api/categories?hierarchical=true') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockCategories),
        } as Response);
      }
      if (url === '/api/transactions') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            success: true,
            transaction: {
              id: 'tx-1',
              amount: '100.00',
              description: 'Test transaction',
            },
          }),
        } as Response);
      }
      return Promise.resolve({
        ok: false,
        json: () => Promise.resolve({}),
      } as Response);
    });

    render(<TransactionEntryForm onSuccess={mockOnSuccess} />);

    // Wait for form to load
    await waitFor(() => {
      expect(screen.queryByText('Loading accounts...')).not.toBeInTheDocument();
    });

    // Fill out the form
    const accountSelect = screen.getByRole('combobox');
    await user.click(accountSelect);
    const checkingOption = screen.getByText('Checking Account');
    await user.click(checkingOption);

    const amountInput = screen.getByLabelText(/amount/i);
    await user.clear(amountInput);
    await user.type(amountInput, '100');

    const descriptionInput = screen.getByLabelText(/description/i);
    await user.type(descriptionInput, 'Test transaction');

    // Submit the form
    const submitButton = screen.getByRole('button', { name: /create transaction/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          accountId: 'acc-1',
          amount: 100,
          type: 'EXPENSE',
          description: 'Test transaction',
          categoryId: '',
          date: expect.any(Date),
          notes: '',
        }),
      });
    });

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith('Transaction created successfully');
      expect(mockOnSuccess).toHaveBeenCalledWith('tx-1');
    });
  });

  it('handles transaction submission errors', async () => {
    // Mock failed transaction creation
    mockFetch.mockImplementation((url) => {
      if (url === '/api/accounts') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockAccounts),
        } as Response);
      }
      if (url === '/api/categories?hierarchical=true') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockCategories),
        } as Response);
      }
      if (url === '/api/transactions') {
        return Promise.resolve({
          ok: false,
          json: () => Promise.resolve({
            error: 'Validation Error',
            message: 'Invalid transaction data',
          }),
        } as Response);
      }
      return Promise.resolve({
        ok: false,
        json: () => Promise.resolve({}),
      } as Response);
    });

    render(<TransactionEntryForm />);

    // Wait for form to load
    await waitFor(() => {
      expect(screen.queryByText('Loading accounts...')).not.toBeInTheDocument();
    });

    // Fill out the form
    const accountSelect = screen.getByRole('combobox');
    await user.click(accountSelect);
    const checkingOption = screen.getByText('Checking Account');
    await user.click(checkingOption);

    const amountInput = screen.getByLabelText(/amount/i);
    await user.clear(amountInput);
    await user.type(amountInput, '100');

    const descriptionInput = screen.getByLabelText(/description/i);
    await user.type(descriptionInput, 'Test transaction');

    // Submit the form
    const submitButton = screen.getByRole('button', { name: /create transaction/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Invalid transaction data');
    });
  });

  it('supports different transaction types', async () => {
    render(<TransactionEntryForm />);

    // Wait for form to load
    await waitFor(() => {
      expect(screen.queryByText('Loading accounts...')).not.toBeInTheDocument();
    });

    // Check default type is EXPENSE
    const expenseButton = screen.getByRole('button', { name: /expense/i });
    expect(expenseButton).toHaveAttribute('data-state', 'on');

    // Switch to INCOME
    const incomeButton = screen.getByRole('button', { name: /income/i });
    await user.click(incomeButton);
    
    expect(incomeButton).toHaveAttribute('data-state', 'on');
    expect(expenseButton).not.toHaveAttribute('data-state', 'on');
  });

  it('auto-saves draft data', async () => {
    render(<TransactionEntryForm />);

    // Wait for form to load
    await waitFor(() => {
      expect(screen.queryByText('Loading accounts...')).not.toBeInTheDocument();
    });

    const descriptionInput = screen.getByLabelText(/description/i);
    await user.type(descriptionInput, 'Draft transaction');

    // Wait for auto-save interval
    await waitFor(
      () => {
        expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
          'transaction-entry-draft',
          expect.stringContaining('Draft transaction')
        );
      },
      { timeout: 6000 }
    );
  });

  it('loads draft data on initialization', () => {
    const draftData = JSON.stringify({
      description: 'Previously saved draft',
      amount: 50,
      type: 'INCOME',
      lastSaved: new Date().toISOString(),
    });

    mockLocalStorage.getItem.mockReturnValue(draftData);

    render(<TransactionEntryForm />);

    expect(screen.getByDisplayValue('Previously saved draft')).toBeInTheDocument();
    expect(screen.getByDisplayValue('50')).toBeInTheDocument();
    
    const incomeButton = screen.getByRole('button', { name: /income/i });
    expect(incomeButton).toHaveAttribute('data-state', 'on');
  });
});