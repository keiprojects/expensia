import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AccountCreateForm } from '../../../src/components/financial/account-create-form';
import { AccountService } from '@/lib/account-service';
import { toast } from 'sonner';

// Mock dependencies
jest.mock('@/lib/account-service');
jest.mock('sonner');

const mockAccountService = AccountService as jest.Mocked<typeof AccountService>;
const mockToast = toast as jest.Mocked<typeof toast>;

describe('AccountCreateForm', () => {
  const mockOnSuccess = jest.fn();
  const mockOnCancel = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders all account type options with visual indicators', () => {
    render(<AccountCreateForm onSuccess={mockOnSuccess} onCancel={mockOnCancel} />);
    
    // Check if form is rendered
    expect(screen.getByText('Create New Account')).toBeInTheDocument();
    
    // Check account type dropdown
    const accountTypeSelect = screen.getByRole('combobox');
    expect(accountTypeSelect).toBeInTheDocument();
    
    // Open dropdown and verify all 5 account types are present
    fireEvent.click(accountTypeSelect);
    expect(screen.getByText('Regular')).toBeInTheDocument();
    expect(screen.getByText('Cash')).toBeInTheDocument();
    expect(screen.getByText('Savings')).toBeInTheDocument();
    expect(screen.getByText('Credit')).toBeInTheDocument();
    expect(screen.getByText('Debt')).toBeInTheDocument();
  });

  it('shows visual indicators for each account type selection', async () => {
    const user = userEvent.setup();
    render(<AccountCreateForm onSuccess={mockOnSuccess} onCancel={mockOnCancel} />);
    
    const accountTypeSelect = screen.getByRole('combobox');
    
    // Test CASH type visual indicator
    await user.click(accountTypeSelect);
    await user.click(screen.getByText('Cash'));
    
    // Visual indicator should appear
    expect(screen.getByText('Physical cash and cash equivalents')).toBeInTheDocument();
  });

  it('validates required fields', async () => {
    const user = userEvent.setup();
    render(<AccountCreateForm onSuccess={mockOnSuccess} onCancel={mockOnCancel} />);
    
    const createButton = screen.getByRole('button', { name: /create account/i });
    await user.click(createButton);
    
    // Should show validation errors
    expect(mockToast.error).toHaveBeenCalledWith(
      expect.stringContaining('validation')
    );
  });

  it('creates account successfully with valid data', async () => {
    const user = userEvent.setup();
    const mockAccount = {
      id: '123',
      name: 'Test Account',
      type: 'SAVINGS' as const,
      initialBalance: '1000.00',
      description: 'Test description',
      includeInNetWorth: true,
      isActive: true,
      userId: 'user123',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    mockAccountService.createAccount.mockResolvedValue(mockAccount);
    
    render(<AccountCreateForm onSuccess={mockOnSuccess} onCancel={mockOnCancel} />);
    
    // Fill form
    await user.type(screen.getByLabelText(/account name/i), 'Test Account');
    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByText('Savings'));
    await user.type(screen.getByLabelText(/initial balance/i), '1000');
    await user.type(screen.getByLabelText(/description/i), 'Test description');
    
    // Submit form
    await user.click(screen.getByRole('button', { name: /create account/i }));
    
    await waitFor(() => {
      expect(mockAccountService.createAccount).toHaveBeenCalledWith({
        name: 'Test Account',
        type: 'SAVINGS',
        initialBalance: '1000',
        description: 'Test description',
        includeInNetWorth: true,
      });
      expect(mockOnSuccess).toHaveBeenCalledWith(mockAccount);
      expect(mockToast.success).toHaveBeenCalledWith('Account created successfully!');
    });
  });

  it('handles creation errors gracefully', async () => {
    const user = userEvent.setup();
    const errorMessage = 'Failed to create account';
    
    mockAccountService.createAccount.mockRejectedValue(new Error(errorMessage));
    
    render(<AccountCreateForm onSuccess={mockOnSuccess} onCancel={mockOnCancel} />);
    
    // Fill and submit form
    await user.type(screen.getByLabelText(/account name/i), 'Test Account');
    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByText('Regular'));
    await user.click(screen.getByRole('button', { name: /create account/i }));
    
    await waitFor(() => {
      expect(mockToast.error).toHaveBeenCalledWith(errorMessage);
      expect(mockOnSuccess).not.toHaveBeenCalled();
    });
  });

  it('calls onCancel when cancel button is clicked', async () => {
    const user = userEvent.setup();
    render(<AccountCreateForm onSuccess={mockOnSuccess} onCancel={mockOnCancel} />);
    
    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    await user.click(cancelButton);
    
    expect(mockOnCancel).toHaveBeenCalled();
  });

  it('toggles includeInNetWorth checkbox correctly', async () => {
    const user = userEvent.setup();
    render(<AccountCreateForm onSuccess={mockOnSuccess} onCancel={mockOnCancel} />);
    
    const checkbox = screen.getByRole('checkbox', { name: /include in net worth/i });
    
    // Should be checked by default
    expect(checkbox).toBeChecked();
    
    // Uncheck it
    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();
    
    // Check it again
    await user.click(checkbox);
    expect(checkbox).toBeChecked();
  });

  it('shows loading state during account creation', async () => {
    const user = userEvent.setup();
    
    // Mock a delayed response
    mockAccountService.createAccount.mockImplementation(
      () => new Promise(resolve => setTimeout(resolve, 100))
    );
    
    render(<AccountCreateForm onSuccess={mockOnSuccess} onCancel={mockOnCancel} />);
    
    // Fill and submit form
    await user.type(screen.getByLabelText(/account name/i), 'Test Account');
    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByText('Regular'));
    
    const createButton = screen.getByRole('button', { name: /create account/i });
    await user.click(createButton);
    
    // Button should show loading state
    expect(createButton).toBeDisabled();
    expect(screen.getByText(/creating/i)).toBeInTheDocument();
  });
});