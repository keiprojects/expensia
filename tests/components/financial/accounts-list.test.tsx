import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AccountsList } from '../accounts-list';
import { AccountService } from '@/lib/account-service';
import { toast } from 'sonner';

// Mock dependencies
jest.mock('@/lib/account-service');
jest.mock('sonner');

const mockAccountService = AccountService as jest.Mocked<typeof AccountService>;
const mockToast = toast as jest.Mocked<typeof toast>;

describe('AccountsList', () => {
  const mockAccounts = [
    {
      id: '1',
      name: 'Checking Account',
      type: 'REGULAR' as const,
      initialBalance: '500.00',
      description: 'Main checking account',
      includeInNetWorth: true,
      isActive: true,
      userId: 'user123',
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-02'),
    },
    {
      id: '2',
      name: 'Savings Account',
      type: 'SAVINGS' as const,
      initialBalance: '2000.00',
      description: 'Emergency fund',
      includeInNetWorth: true,
      isActive: true,
      userId: 'user123',
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-02'),
    },
    {
      id: '3',
      name: 'Credit Card',
      type: 'CREDIT' as const,
      initialBalance: '0.00',
      description: 'Main credit card',
      includeInNetWorth: true,
      isActive: false,
      userId: 'user123',
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-02'),
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    mockAccountService.getUserAccounts.mockResolvedValue(mockAccounts);
  });

  it('loads and displays accounts correctly', async () => {
    render(<AccountsList />);
    
    // Should show loading initially
    expect(screen.getByText(/loading accounts/i)).toBeInTheDocument();
    
    // Wait for accounts to load
    await waitFor(() => {
      expect(screen.getByText('Checking Account')).toBeInTheDocument();
      expect(screen.getByText('Savings Account')).toBeInTheDocument();
      expect(screen.getByText('Credit Card')).toBeInTheDocument();
    });
    
    expect(mockAccountService.getUserAccounts).toHaveBeenCalled();
  });

  it('displays account information correctly', async () => {
    render(<AccountsList />);
    
    await waitFor(() => {
      // Check account details
      expect(screen.getByText('Checking Account')).toBeInTheDocument();
      expect(screen.getByText('$500.00')).toBeInTheDocument();
      expect(screen.getByText('Main checking account')).toBeInTheDocument();
      expect(screen.getByText('Regular')).toBeInTheDocument();
    });
  });

  it('filters accounts by type', async () => {
    const user = userEvent.setup();
    render(<AccountsList />);
    
    // Wait for accounts to load
    await waitFor(() => {
      expect(screen.getByText('Checking Account')).toBeInTheDocument();
    });
    
    // Apply SAVINGS filter
    const filterSelect = screen.getByRole('combobox', { name: /filter by type/i });
    await user.click(filterSelect);
    await user.click(screen.getByText('Savings'));
    
    // Should only show savings accounts
    expect(screen.getByText('Savings Account')).toBeInTheDocument();
    expect(screen.queryByText('Checking Account')).not.toBeInTheDocument();
    expect(screen.queryByText('Credit Card')).not.toBeInTheDocument();
  });

  it('filters accounts by status (active/inactive)', async () => {
    const user = userEvent.setup();
    render(<AccountsList />);
    
    // Wait for accounts to load
    await waitFor(() => {
      expect(screen.getByText('Checking Account')).toBeInTheDocument();
    });
    
    // Apply inactive filter
    const statusFilter = screen.getByRole('combobox', { name: /filter by status/i });
    await user.click(statusFilter);
    await user.click(screen.getByText('Inactive'));
    
    // Should only show inactive accounts
    expect(screen.getByText('Credit Card')).toBeInTheDocument();
    expect(screen.queryByText('Checking Account')).not.toBeInTheDocument();
    expect(screen.queryByText('Savings Account')).not.toBeInTheDocument();
  });

  it('searches accounts by name', async () => {
    const user = userEvent.setup();
    render(<AccountsList />);
    
    // Wait for accounts to load
    await waitFor(() => {
      expect(screen.getByText('Checking Account')).toBeInTheDocument();
    });
    
    // Search for "checking"
    const searchInput = screen.getByPlaceholderText(/search accounts/i);
    await user.type(searchInput, 'checking');
    
    // Should only show checking account
    expect(screen.getByText('Checking Account')).toBeInTheDocument();
    expect(screen.queryByText('Savings Account')).not.toBeInTheDocument();
    expect(screen.queryByText('Credit Card')).not.toBeInTheDocument();
  });

  it('sorts accounts by different criteria', async () => {
    const user = userEvent.setup();
    render(<AccountsList />);
    
    // Wait for accounts to load
    await waitFor(() => {
      expect(screen.getByText('Checking Account')).toBeInTheDocument();
    });
    
    // Change sort to balance (descending)
    const sortSelect = screen.getByRole('combobox', { name: /sort by/i });
    await user.click(sortSelect);
    await user.click(screen.getByText('Balance (High to Low)'));
    
    // Accounts should be reordered (Savings $2000 should be first)
    const accountCards = screen.getAllByTestId('account-card');
    expect(accountCards[0]).toHaveTextContent('Savings Account');
    expect(accountCards[1]).toHaveTextContent('Checking Account');
  });

  it('handles account loading errors', async () => {
    mockAccountService.getUserAccounts.mockRejectedValue(new Error('Failed to load accounts'));
    
    render(<AccountsList />);
    
    await waitFor(() => {
      expect(screen.getByText(/error loading accounts/i)).toBeInTheDocument();
    });
  });

  it('shows empty state when no accounts exist', async () => {
    mockAccountService.getUserAccounts.mockResolvedValue([]);
    
    render(<AccountsList />);
    
    await waitFor(() => {
      expect(screen.getByText(/no accounts found/i)).toBeInTheDocument();
      expect(screen.getByText(/create your first account/i)).toBeInTheDocument();
    });
  });

  it('refreshes accounts list when refresh button is clicked', async () => {
    const user = userEvent.setup();
    render(<AccountsList />);
    
    // Wait for initial load
    await waitFor(() => {
      expect(screen.getByText('Checking Account')).toBeInTheDocument();
    });
    
    // Clear the mock and click refresh
    mockAccountService.getUserAccounts.mockClear();
    const refreshButton = screen.getByRole('button', { name: /refresh/i });
    await user.click(refreshButton);
    
    // Should call service again
    expect(mockAccountService.getUserAccounts).toHaveBeenCalledTimes(1);
  });

  it('opens create account dialog', async () => {
    const user = userEvent.setup();
    render(<AccountsList />);
    
    // Wait for accounts to load
    await waitFor(() => {
      expect(screen.getByText('Checking Account')).toBeInTheDocument();
    });
    
    // Click create account button
    const createButton = screen.getByRole('button', { name: /create new account/i });
    await user.click(createButton);
    
    // Should open create dialog
    expect(screen.getByText(/create new account/i)).toBeInTheDocument();
  });

  it('shows account type visual indicators', async () => {
    render(<AccountsList />);
    
    await waitFor(() => {
      // Should show type badges with appropriate colors
      expect(screen.getByText('Regular')).toBeInTheDocument();
      expect(screen.getByText('Savings')).toBeInTheDocument();
      expect(screen.getByText('Credit')).toBeInTheDocument();
    });
  });

  it('handles account deactivation', async () => {
    const user = userEvent.setup();
    mockAccountService.deactivateAccount.mockResolvedValue({
      ...mockAccounts[0],
      isActive: false,
    });
    
    render(<AccountsList />);
    
    // Wait for accounts to load
    await waitFor(() => {
      expect(screen.getByText('Checking Account')).toBeInTheDocument();
    });
    
    // Find and click the more actions button for the first account
    const moreButtons = screen.getAllByRole('button', { name: /more actions/i });
    await user.click(moreButtons[0]);
    
    // Click deactivate
    await user.click(screen.getByText(/deactivate/i));
    
    // Confirm deactivation
    await user.click(screen.getByRole('button', { name: /confirm deactivate/i }));
    
    await waitFor(() => {
      expect(mockAccountService.deactivateAccount).toHaveBeenCalledWith('1');
      expect(mockToast.success).toHaveBeenCalledWith('Account deactivated successfully');
    });
  });
});