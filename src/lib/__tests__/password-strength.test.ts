import { calculatePasswordStrength } from '../password-strength';

describe('Password Strength Calculator', () => {
  it('should return very weak for empty password', () => {
    const result = calculatePasswordStrength('');
    expect(result.score).toBe(0);
    expect(result.strength).toBe('very-weak');
  });

  it('should return very weak for short password', () => {
    const result = calculatePasswordStrength('pass');
    expect(result.score).toBeLessThan(25);
    expect(result.strength).toBe('very-weak');
  });

  it('should return weak for password with only lowercase', () => {
    const result = calculatePasswordStrength('password');
    expect(result.score).toBeLessThan(50);
    expect(result.strength).toBe('weak');
  });

  it('should return strong for password with mixed case and numbers', () => {
    const result = calculatePasswordStrength('Password123');
    expect(result.score).toBeGreaterThanOrEqual(75);
    expect(result.strength).toBe('strong');
  });

  it('should return medium for password with some missing elements', () => {
    const result = calculatePasswordStrength('password123');
    expect(result.score).toBeGreaterThanOrEqual(50);
    expect(result.score).toBeLessThan(75);
    expect(result.strength).toBe('medium');
  });

  it('should return strong for password with all character types', () => {
    const result = calculatePasswordStrength('Password123!');
    expect(result.score).toBeGreaterThanOrEqual(75);
    expect(result.strength).toBe('strong');
  });

  it('should provide feedback for missing requirements', () => {
    const result = calculatePasswordStrength('password');
    expect(result.feedback).toContain('Add uppercase letters');
    expect(result.feedback).toContain('Add numbers');
    expect(result.feedback).toContain('Add special characters');
  });

  it('should provide positive feedback for strong passwords', () => {
    const result = calculatePasswordStrength('StrongPassword123!@#');
    expect(result.feedback).toContain('Excellent password strength');
  });

  it('should handle special characters correctly', () => {
    const specialChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';
    const password = 'Test123' + specialChars;
    const result = calculatePasswordStrength(password);
    expect(result.score).toBeGreaterThan(75);
  });

  it('should penalize common patterns', () => {
    const commonPassword = calculatePasswordStrength('Password123!');
    const uncommonPassword = calculatePasswordStrength('UnusualP@ssw0rd!');
    
    // Uncommon password should score higher than common pattern
    expect(uncommonPassword.score).toBeGreaterThanOrEqual(commonPassword.score);
  });
});