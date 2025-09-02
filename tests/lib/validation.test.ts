import {
  loginSchema,
  registrationSchema,
  passwordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  createAccountSchema,
  updateAccountSchema,
  accountTypeSchema,
} from '../validation';
import { AccountType } from '@/types/financial';

describe('Authentication Validation Schemas', () => {
  describe('passwordSchema', () => {
    it('should accept strong passwords', () => {
      const strongPasswords = [
        'Password123!',
        'MyStrongP@ssw0rd',
        'Test123$%^',
        'SecurePass123#'
      ];

      strongPasswords.forEach(password => {
        const result = passwordSchema.safeParse(password);
        expect(result.success).toBe(true);
      });
    });

    it('should reject weak passwords', () => {
      const weakPasswords = [
        'password', // no uppercase, numbers, or special chars
        'PASSWORD', // no lowercase, numbers, or special chars
        '12345678', // no letters or special chars
        'Pass123', // too short
        'password123', // no uppercase or special chars
        'PASSWORD123', // no lowercase or special chars
        'Password123', // no special chars
      ];

      weakPasswords.forEach(password => {
        const result = passwordSchema.safeParse(password);
        expect(result.success).toBe(false);
      });
    });
  });

  describe('loginSchema', () => {
    it('should accept valid login credentials', () => {
      const validLogin = {
        email: 'test@example.com',
        password: 'Password123!',
        rememberMe: true
      };

      const result = loginSchema.safeParse(validLogin);
      expect(result.success).toBe(true);
    });

    it('should reject invalid email formats', () => {
      const invalidLogin = {
        email: 'invalid-email',
        password: 'Password123!',
        rememberMe: false
      };

      const result = loginSchema.safeParse(invalidLogin);
      expect(result.success).toBe(false);
    });

    it('should make rememberMe optional', () => {
      const loginWithoutRememberMe = {
        email: 'test@example.com',
        password: 'Password123!'
      };

      const result = loginSchema.safeParse(loginWithoutRememberMe);
      expect(result.success).toBe(true);
    });
  });

  describe('registrationSchema', () => {
    it('should accept valid registration data', () => {
      const validRegistration = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'Password123!',
        confirmPassword: 'Password123!',
        acceptTerms: true
      };

      const result = registrationSchema.safeParse(validRegistration);
      expect(result.success).toBe(true);
    });

    it('should reject mismatched passwords', () => {
      const mismatchedPasswords = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'Password123!',
        confirmPassword: 'DifferentPassword123!',
        acceptTerms: true
      };

      const result = registrationSchema.safeParse(mismatchedPasswords);
      expect(result.success).toBe(false);
    });

    it('should require terms acceptance', () => {
      const withoutTerms = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'Password123!',
        confirmPassword: 'Password123!',
        acceptTerms: false
      };

      const result = registrationSchema.safeParse(withoutTerms);
      expect(result.success).toBe(false);
    });

    it('should require minimum name length', () => {
      const shortName = {
        name: 'A',
        email: 'john@example.com',
        password: 'Password123!',
        confirmPassword: 'Password123!',
        acceptTerms: true
      };

      const result = registrationSchema.safeParse(shortName);
      expect(result.success).toBe(false);
    });
  });


  describe('forgotPasswordSchema', () => {
    it('should accept valid email', () => {
      const validEmail = { email: 'test@example.com' };
      const result = forgotPasswordSchema.safeParse(validEmail);
      expect(result.success).toBe(true);
    });

    it('should reject invalid email', () => {
      const invalidEmail = { email: 'invalid-email' };
      const result = forgotPasswordSchema.safeParse(invalidEmail);
      expect(result.success).toBe(false);
    });
  });

  describe('resetPasswordSchema', () => {
    it('should accept valid reset password data', () => {
      const validReset = {
        password: 'NewPassword123!',
        confirmPassword: 'NewPassword123!',
        token: 'valid-reset-token'
      };

      const result = resetPasswordSchema.safeParse(validReset);
      expect(result.success).toBe(true);
    });

    it('should reject mismatched passwords', () => {
      const mismatchedReset = {
        password: 'NewPassword123!',
        confirmPassword: 'DifferentPassword123!',
        token: 'valid-reset-token'
      };

      const result = resetPasswordSchema.safeParse(mismatchedReset);
      expect(result.success).toBe(false);
    });
  });
});

describe('Account Validation Schemas', () => {
  describe('accountTypeSchema', () => {
    it('accepts all valid account types', () => {
      const validTypes: AccountType[] = ['REGULAR', 'CASH', 'SAVINGS', 'CREDIT', 'DEBT'];
      
      validTypes.forEach(type => {
        const result = accountTypeSchema.safeParse(type);
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data).toBe(type);
        }
      });
    });

    it('rejects invalid account types', () => {
      const invalidTypes = ['checking', 'credit_card', 'loan', 'investment', '', null, undefined];
      
      invalidTypes.forEach(type => {
        const result = accountTypeSchema.safeParse(type);
        expect(result.success).toBe(false);
      });
    });
  });

  describe('createAccountSchema', () => {
    const validAccountData = {
      name: 'Test Account',
      type: 'REGULAR' as AccountType,
      initialBalance: 1000.50,
      description: 'Test description',
      includeInNetWorth: true,
    };

    it('validates correct account creation data', () => {
      const result = createAccountSchema.safeParse(validAccountData);
      expect(result.success).toBe(true);
    });

    describe('name validation', () => {
      it('requires account name', () => {
        const data = { ...validAccountData, name: '' };
        const result = createAccountSchema.safeParse(data);
        expect(result.success).toBe(false);
      });

      it('validates name length limits', () => {
        const longName = 'a'.repeat(101);
        const data = { ...validAccountData, name: longName };
        const result = createAccountSchema.safeParse(data);
        expect(result.success).toBe(false);
      });
    });

    describe('initial balance validation', () => {
      it('requires initial balance', () => {
        const { initialBalance, ...dataWithoutBalance } = validAccountData;
        void initialBalance; // Acknowledged unused destructured variable
        const result = createAccountSchema.safeParse(dataWithoutBalance);
        expect(result.success).toBe(false);
      });

      it('accepts negative balances for Credit and Debt types', () => {
        const creditData = { ...validAccountData, type: 'CREDIT' as AccountType, initialBalance: -200.50 };
        const debtData = { ...validAccountData, type: 'DEBT' as AccountType, initialBalance: -1000.00 };
        
        expect(createAccountSchema.safeParse(creditData).success).toBe(true);
        expect(createAccountSchema.safeParse(debtData).success).toBe(true);
      });

      it('coerces string numbers to numbers', () => {
        const stringData = { ...validAccountData, initialBalance: '1234.56' as unknown };
        const result = createAccountSchema.safeParse(stringData);
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.initialBalance).toBe(1234.56);
          expect(typeof result.data.initialBalance).toBe('number');
        }
      });
    });

    describe('description validation', () => {
      it('validates description length limit', () => {
        const longDescription = 'a'.repeat(501);
        const data = { ...validAccountData, description: longDescription };
        const result = createAccountSchema.safeParse(data);
        expect(result.success).toBe(false);
      });

      it('trims whitespace from description', () => {
        const data = { ...validAccountData, description: '  trimmed description  ' };
        const result = createAccountSchema.safeParse(data);
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.description).toBe('trimmed description');
        }
      });
    });

    describe('includeInNetWorth validation', () => {
      it('defaults to true when not provided', () => {
        const { includeInNetWorth, ...dataWithoutNetWorth } = validAccountData;
        void includeInNetWorth; // Acknowledged unused destructured variable
        const result = createAccountSchema.safeParse(dataWithoutNetWorth);
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.includeInNetWorth).toBe(true);
        }
      });
    });
  });

  describe('updateAccountSchema', () => {
    const validUpdateData = {
      name: 'Updated Account Name',
      description: 'Updated description',
      includeInNetWorth: false,
    };

    it('validates correct account update data', () => {
      const result = updateAccountSchema.safeParse(validUpdateData);
      expect(result.success).toBe(true);
    });

    it('validates name length in updates', () => {
      const longName = 'a'.repeat(101);
      const data = { ...validUpdateData, name: longName };
      const result = updateAccountSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('requires name field for updates', () => {
      const { name, ...dataWithoutName } = validUpdateData;
      void name; // Acknowledged unused destructured variable
      const result = updateAccountSchema.safeParse(dataWithoutName);
      expect(result.success).toBe(false);
    });
  });
});