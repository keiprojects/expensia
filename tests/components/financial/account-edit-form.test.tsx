import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AccountEditForm } from '../account-edit-form';
import { AccountService } from '@/lib/account-service';
import { toast } from 'sonner';

// Mock dependencies
jest.mock('@/lib/account-service');
jest.mock('sonner');

const mockAccountService = AccountService as jest.Mocked<typeof AccountService>;
const mockToast = toast as jest.Mocked<typeof toast>;

describe('AccountEditForm', () => {
  const mockOnSuccess = jest.fn();
  const mockOnCancel = jest.fn();
  
  const mockAccount = {
    id: '123',
    name: 'Test Account',
    type: 'SAVINGS' as const,
    initialBalance: '1000.00',
    description: 'Test description',
    includeInNetWorth: true,
    isActive: true,
    userId: 'user123',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-02'),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockAccountService.getAccount.mockResolvedValue(mockAccount);
  });

  it('loads and displays account data correctly', async () => {
    render(<AccountEditForm accountId="123" onSuccess={mockOnSuccess} onCancel={mockOnCancel} />);
    
    // Should show loading initially
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
    
    // Wait for account data to load
    await waitFor(() => {
      expect(screen.getByDisplayValue('Test Account')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Test description')).toBeInTheDocument();
    });
    
    expect(mockAccountService.getAccount).toHaveBeenCalledWith('123');
  });

  it('shows account type as locked field', async () => {
    render(<AccountEditForm accountId="123" onSuccess={mockOnSuccess} onCancel={mockOnCancel} />);
    
    await waitFor(() => {
      expect(screen.getByText('Savings')).toBeInTheDocument();
      expect(screen.getByText(/account type cannot be changed/i)).toBeInTheDocument();
    });
  });

  it('shows initial balance as locked field', async () => {
    render(<AccountEditForm accountId="123" onSuccess={mockOnSuccess} onCancel={mockOnCancel} />);
    
    await waitFor(() => {
      expect(screen.getByDisplayValue('$1,000.00')).toBeInTheDocument();
      expect(screen.getByText(/initial balance cannot be changed/i)).toBeInTheDocument();
    });
  });

  it('updates account successfully with valid changes', async () => {
    const user = userEvent.setup();
    const updatedAccount = { ...mockAccount, name: 'Updated Account' };
    
    mockAccountService.updateAccount.mockResolvedValue(updatedAccount);
    
    render(<AccountEditForm accountId="123" onSuccess={mockOnSuccess} onCancel={mockOnCancel} />);
    
    // Wait for form to load
    await waitFor(() => {
      expect(screen.getByDisplayValue('Test Account')).toBeInTheDocument();
    });
    
    // Update account name
    const nameInput = screen.getByDisplayValue('Test Account');
    await user.clear(nameInput);
    await user.type(nameInput, 'Updated Account');
    
    // Submit form
    await user.click(screen.getByRole('button', { name: /save changes/i }));
    
    await waitFor(() => {
      expect(mockAccountService.updateAccount).toHaveBeenCalledWith('123', {
        name: 'Updated Account',
        description: 'Test description',
        includeInNetWorth: true,
      });
      expect(mockOnSuccess).toHaveBeenCalledWith(updatedAccount);
      expect(mockToast.success).toHaveBeenCalledWith('Account updated successfully!');
    });
  });

  it('validates required fields during update', async () => {
    const user = userEvent.setup();
    render(<AccountEditForm accountId="123" onSuccess={mockOnSuccess} onCancel={mockOnCancel} />);
    
    // Wait for form to load
    await waitFor(() => {
      expect(screen.getByDisplayValue('Test Account')).toBeInTheDocument();
    });
    
    // Clear required field
    const nameInput = screen.getByDisplayValue('Test Account');
    await user.clear(nameInput);
    
    // Submit form
    await user.click(screen.getByRole('button', { name: /save changes/i }));
    
    // Should show validation error
    expect(mockToast.error).toHaveBeenCalledWith(
      expect.stringContaining('validation')
    );
  });

  it('handles update errors gracefully', async () => {
    const user = userEvent.setup();
    const errorMessage = 'Failed to update account';
    
    mockAccountService.updateAccount.mockRejectedValue(new Error(errorMessage));
    
    render(<AccountEditForm accountId="123" onSuccess={mockOnSuccess} onCancel={mockOnCancel} />);
    
    // Wait for form to load
    await waitFor(() => {
      expect(screen.getByDisplayValue('Test Account')).toBeInTheDocument();
    });
    
    // Make a change and submit
    const nameInput = screen.getByDisplayValue('Test Account');
    await user.clear(nameInput);
    await user.type(nameInput, 'Updated Account');
    await user.click(screen.getByRole('button', { name: /save changes/i }));
    
    await waitFor(() => {
      expect(mockToast.error).toHaveBeenCalledWith(errorMessage);
      expect(mockOnSuccess).not.toHaveBeenCalled();
    });
  });

  it('handles account loading errors', async () => {
    mockAccountService.getAccount.mockRejectedValue(new Error('Account not found'));
    
    render(<AccountEditForm accountId="123" onSuccess={mockOnSuccess} onCancel={mockOnCancel} />);
    
    await waitFor(() => {
      expect(screen.getByText(/error loading account/i)).toBeInTheDocument();
    });
  });

  it('calls onCancel when cancel button is clicked', async () => {
    const user = userEvent.setup();
    render(<AccountEditForm accountId="123" onSuccess={mockOnSuccess} onCancel={mockOnCancel} />);
    
    // Wait for form to load
    await waitFor(() => {
      expect(screen.getByDisplayValue('Test Account')).toBeInTheDocument();
    });
    
    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    await user.click(cancelButton);
    
    expect(mockOnCancel).toHaveBeenCalled();
  });

  it('toggles includeInNetWorth checkbox correctly', async () => {
    const user = userEvent.setup();
    render(<AccountEditForm accountId="123" onSuccess={mockOnSuccess} onCancel={mockOnCancel} />);
    
    // Wait for form to load
    await waitFor(() => {
      expect(screen.getByDisplayValue('Test Account')).toBeInTheDocument();
    });
    
    const checkbox = screen.getByRole('checkbox', { name: /include in net worth/i });
    
    // Should be checked by default (from mock data)
    expect(checkbox).toBeChecked();
    
    // Uncheck it
    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();
  });

  it('shows loading state during update', async () => {
    const user = userEvent.setup();
    
    // Mock a delayed response
    mockAccountService.updateAccount.mockImplementation(
      () => new Promise(resolve => setTimeout(resolve, 100))
    );
    
    render(<AccountEditForm accountId="123" onSuccess={mockOnSuccess} onCancel={mockOnCancel} />);
    
    // Wait for form to load
    await waitFor(() => {
      expect(screen.getByDisplayValue('Test Account')).toBeInTheDocument();
    });
    
    // Make a change and submit
    const nameInput = screen.getByDisplayValue('Test Account');
    await user.clear(nameInput);
    await user.type(nameInput, 'Updated Account');
    
    const saveButton = screen.getByRole('button', { name: /save changes/i });
    await user.click(saveButton);
    
    // Button should show loading state
    expect(saveButton).toBeDisabled();
    expect(screen.getByText(/saving/i)).toBeInTheDocument();
  });
});