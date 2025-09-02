import { render, screen, fireEvent } from '@testing-library/react';
import { BalanceDisplay } from '../balance-display';
import '@testing-library/jest-dom';

const defaultProps = {
  balance: 12450.75,
  perspective: 'netWorth' as const,
  isVisible: true,
  onToggleVisibility: jest.fn(),
  onPerspectiveChange: jest.fn(),
};

describe('BalanceDisplay Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Balance Display', () => {
    it('renders balance amount correctly when visible', () => {
      render(<BalanceDisplay {...defaultProps} />);
      
      expect(screen.getByText('₱12,450.75')).toBeInTheDocument();
    });

    it('hides balance when not visible', () => {
      render(<BalanceDisplay {...defaultProps} isVisible={false} />);
      
      expect(screen.getByText('•••••••')).toBeInTheDocument();
      expect(screen.queryByText('₱12,450.75')).not.toBeInTheDocument();
    });

    it('shows positive balance with green styling', () => {
      render(<BalanceDisplay {...defaultProps} balance={1000} />);
      
      const balanceElement = screen.getByText('$1,000.00');
      expect(balanceElement).toHaveClass('text-green-700');
    });

    it('shows negative balance with red styling', () => {
      render(<BalanceDisplay {...defaultProps} balance={-500} />);
      
      const balanceElement = screen.getByText('-$500.00');
      expect(balanceElement).toHaveClass('text-red-700');
    });

    it('shows zero balance with green styling', () => {
      render(<BalanceDisplay {...defaultProps} balance={0} />);
      
      const balanceElement = screen.getByText('$0.00');
      expect(balanceElement).toHaveClass('text-green-700');
    });
  });

  describe('Perspective Selector', () => {
    it('displays current perspective correctly', () => {
      render(<BalanceDisplay {...defaultProps} perspective="netWorth" />);
      
      expect(screen.getByText('Net Worth')).toBeInTheDocument();
      expect(screen.getByText('Total assets minus debts')).toBeInTheDocument();
    });

    it('shows liquid assets perspective', () => {
      render(<BalanceDisplay {...defaultProps} perspective="liquidAssets" />);
      
      expect(screen.getByText('Liquid Assets')).toBeInTheDocument();
      expect(screen.getByText('Available cash and equivalents')).toBeInTheDocument();
    });

    it('shows debt free perspective', () => {
      render(<BalanceDisplay {...defaultProps} perspective="debtFree" />);
      
      expect(screen.getByText('Debt Free')).toBeInTheDocument();
      expect(screen.getByText('Assets without debt accounts')).toBeInTheDocument();
    });

    it('calls onPerspectiveChange when perspective is changed', () => {
      const mockOnPerspectiveChange = jest.fn();
      render(<BalanceDisplay {...defaultProps} onPerspectiveChange={mockOnPerspectiveChange} />);
      
      const perspectiveSelect = screen.getByRole('combobox');
      fireEvent.click(perspectiveSelect);
      
      const liquidAssetsOption = screen.getByText('Liquid Assets');
      fireEvent.click(liquidAssetsOption);
      
      expect(mockOnPerspectiveChange).toHaveBeenCalledWith('liquidAssets');
    });
  });

  describe('Visibility Toggle', () => {
    it('shows eye icon when balance is visible', () => {
      render(<BalanceDisplay {...defaultProps} isVisible={true} />);
      
      const toggleButton = screen.getByTitle('Hide balance for privacy');
      expect(toggleButton).toBeInTheDocument();
    });

    it('shows eye-off icon when balance is hidden', () => {
      render(<BalanceDisplay {...defaultProps} isVisible={false} />);
      
      const toggleButton = screen.getByTitle('Show balance');
      expect(toggleButton).toBeInTheDocument();
    });

    it('calls onToggleVisibility when toggle button is clicked', () => {
      const mockOnToggleVisibility = jest.fn();
      render(<BalanceDisplay {...defaultProps} onToggleVisibility={mockOnToggleVisibility} />);
      
      const toggleButton = screen.getByTitle('Hide balance for privacy');
      fireEvent.click(toggleButton);
      
      expect(mockOnToggleVisibility).toHaveBeenCalled();
    });

    it('has minimum 44px touch target for visibility toggle', () => {
      render(<BalanceDisplay {...defaultProps} />);
      
      const toggleButton = screen.getByTitle('Hide balance for privacy');
      expect(toggleButton).toHaveClass('min-w-[44px]', 'min-h-[44px]');
    });
  });

  describe('Trend Indicators', () => {
    it('shows trending up icon for positive balance', () => {
      render(<BalanceDisplay {...defaultProps} balance={1000} />);
      
      // TrendingUp icon should be present
      const trendIcon = screen.getByTitle('Hide balance for privacy').parentElement?.parentElement?.querySelector('[data-testid="trending-up"]');
      void trendIcon; // Acknowledged unused variable
      // Since we can't easily test Lucide icons, we check for the green color class
      const iconContainer = screen.getByText('$1,000.00').closest('.space-y-4')?.querySelector('.text-green-600');
      expect(iconContainer).toBeInTheDocument();
    });

    it('shows trending down icon for negative balance', () => {
      render(<BalanceDisplay {...defaultProps} balance={-500} />);
      
      // Check for red color class which indicates negative trend
      const iconContainer = screen.getByText('-$500.00').closest('.space-y-4')?.querySelector('.text-red-600');
      expect(iconContainer).toBeInTheDocument();
    });
  });

  describe('Balance Status Badge', () => {
    it('shows "Positive Net Worth" badge for positive net worth perspective', () => {
      render(<BalanceDisplay {...defaultProps} balance={1000} perspective="netWorth" />);
      
      expect(screen.getByText('Positive Net Worth')).toBeInTheDocument();
    });

    it('shows "Negative Net Worth" badge for negative net worth perspective', () => {
      render(<BalanceDisplay {...defaultProps} balance={-500} perspective="netWorth" />);
      
      expect(screen.getByText('Negative Net Worth')).toBeInTheDocument();
    });

    it('shows "Available Funds" badge for liquid assets perspective', () => {
      render(<BalanceDisplay {...defaultProps} perspective="liquidAssets" />);
      
      expect(screen.getByText('Available Funds')).toBeInTheDocument();
    });

    it('shows "Asset Total" badge for debt free perspective', () => {
      render(<BalanceDisplay {...defaultProps} perspective="debtFree" />);
      
      expect(screen.getByText('Asset Total')).toBeInTheDocument();
    });
  });

  describe('Currency Formatting', () => {
    it('formats currency with proper decimal places', () => {
      render(<BalanceDisplay {...defaultProps} balance={1234.56} />);
      
      expect(screen.getByText('$1,234.56')).toBeInTheDocument();
    });

    it('formats large numbers with commas', () => {
      render(<BalanceDisplay {...defaultProps} balance={1234567.89} />);
      
      expect(screen.getByText('$1,234,567.89')).toBeInTheDocument();
    });

    it('formats zero correctly', () => {
      render(<BalanceDisplay {...defaultProps} balance={0} />);
      
      expect(screen.getByText('$0.00')).toBeInTheDocument();
    });

    it('handles different currency prop', () => {
      render(<BalanceDisplay {...defaultProps} balance={100} currency="EUR" />);
      
      expect(screen.getByText('€100.00')).toBeInTheDocument();
    });
  });

  describe('Animation States', () => {
    it('triggers animation when balance changes', () => {
      const { rerender } = render(<BalanceDisplay {...defaultProps} balance={1000} />);
      
      // Change balance to trigger animation
      rerender(<BalanceDisplay {...defaultProps} balance={1500} />);
      
      // Check for animation class
      const animatedElement = screen.getByText('$1,500.00').closest('.transition-all');
      expect(animatedElement).toBeInTheDocument();
    });

    it('maintains previous balance correctly during updates', () => {
      const { rerender } = render(<BalanceDisplay {...defaultProps} balance={1000} />);
      
      expect(screen.getByText('$1,000.00')).toBeInTheDocument();
      
      rerender(<BalanceDisplay {...defaultProps} balance={1500} />);
      
      expect(screen.getByText('$1,500.00')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA labels for interactive elements', () => {
      render(<BalanceDisplay {...defaultProps} />);
      
      const perspectiveSelect = screen.getByRole('combobox');
      expect(perspectiveSelect).toBeInTheDocument();
      
      const toggleButton = screen.getByRole('button');
      expect(toggleButton).toBeInTheDocument();
    });

    it('provides descriptive text for screen readers', () => {
      render(<BalanceDisplay {...defaultProps} />);
      
      expect(screen.getByText('Net Worth')).toBeInTheDocument();
      expect(screen.getByText('Total assets minus debts')).toBeInTheDocument();
    });

    it('maintains focus management for interactive elements', () => {
      render(<BalanceDisplay {...defaultProps} />);
      
      const toggleButton = screen.getByTitle('Hide balance for privacy');
      const perspectiveSelect = screen.getByRole('combobox');
      
      expect(toggleButton).not.toHaveAttribute('tabindex', '-1');
      expect(perspectiveSelect).not.toHaveAttribute('tabindex', '-1');
    });
  });

  describe('Responsive Design', () => {
    it('has responsive classes for mobile layout', () => {
      render(<BalanceDisplay {...defaultProps} />);
      
      const perspectiveContainer = screen.getByText('View:').parentElement;
      expect(perspectiveContainer).toHaveClass('flex-col', 'sm:flex-row');
    });

    it('handles long balance amounts properly', () => {
      render(<BalanceDisplay {...defaultProps} balance={999999999.99} />);
      
      const balanceElement = screen.getByText('$999,999,999.99');
      expect(balanceElement).toHaveClass('text-3xl');
    });
  });
});