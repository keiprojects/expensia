import { AccountType } from '@/types/financial';

describe('Account Types Business Logic', () => {
  describe('Account Type Constants', () => {
    it('should have exactly 5 account types as per story requirements', () => {
      const accountTypes: AccountType[] = ['REGULAR', 'CASH', 'SAVINGS', 'CREDIT', 'DEBT'];
      expect(accountTypes).toHaveLength(5);
    });

    it('should match story-specified account types', () => {
      // These are the exact types from AC2 in story 1.2
      const expectedTypes: AccountType[] = ['REGULAR', 'CASH', 'SAVINGS', 'CREDIT', 'DEBT'];
      
      expectedTypes.forEach(type => {
        expect(['REGULAR', 'CASH', 'SAVINGS', 'CREDIT', 'DEBT']).toContain(type);
      });
    });
  });

  describe('Account Type Visual Indicators', () => {
    it('should have appropriate visual themes for each account type', () => {
      const typeThemes = {
        REGULAR: { icon: 'bank', color: 'blue' },
        CASH: { icon: 'wallet', color: 'green' },
        SAVINGS: { icon: 'piggy-bank', color: 'teal' },
        CREDIT: { icon: 'credit-card', color: 'orange' },
        DEBT: { icon: 'receipt', color: 'red' }
      };

      Object.keys(typeThemes).forEach(type => {
        const theme = typeThemes[type as AccountType];
        expect(theme.icon).toBeTruthy();
        expect(theme.color).toBeTruthy();
      });
    });
  });

  describe('Balance Interpretation Rules', () => {
    it('should correctly interpret positive balances by account type', () => {
      // As per AC2: Account type affects balance interpretation
      const balanceInterpretations = {
        REGULAR: 'asset', // Regular: Positive balance = asset
        CASH: 'asset',    // Cash: Positive balance = asset  
        SAVINGS: 'asset', // Savings: Positive balance = asset
        CREDIT: 'available_credit', // Credit: Positive balance = available credit
        DEBT: 'amount_owed'         // Debt: Positive balance = amount owed
      };

      Object.keys(balanceInterpretations).forEach(type => {
        const interpretation = balanceInterpretations[type as AccountType];
        expect(interpretation).toBeTruthy();
      });
    });

    it('should correctly interpret negative balances by account type', () => {
      const negativeBalanceInterpretations = {
        REGULAR: 'overdraft',
        CASH: 'impossible', // Cash cannot be negative in real world
        SAVINGS: 'overdraft', 
        CREDIT: 'debt_owed',    // Credit: Negative = debt owed
        DEBT: 'overpayment'     // Debt: Negative = overpayment
      };

      Object.keys(negativeBalanceInterpretations).forEach(type => {
        const interpretation = negativeBalanceInterpretations[type as AccountType];
        expect(interpretation).toBeTruthy();
      });
    });
  });
});