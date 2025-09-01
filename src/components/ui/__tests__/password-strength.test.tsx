import { render, screen } from '@testing-library/react';
import { PasswordStrength } from '../password-strength';

describe('PasswordStrength Component', () => {
  it('renders without password', () => {
    render(<PasswordStrength password="" />);
    expect(screen.queryByText(/password strength/i)).not.toBeInTheDocument();
  });

  it('shows very weak strength for weak passwords', () => {
    render(<PasswordStrength password="weak" />);
    expect(screen.getByText(/very weak/i)).toBeInTheDocument();
  });

  it('shows weak strength for lowercase only passwords', () => {
    render(<PasswordStrength password="password" />);
    expect(screen.getByText(/weak/i)).toBeInTheDocument();
  });

  it('shows medium strength for partial requirements', () => {
    render(<PasswordStrength password="password123" />);
    expect(screen.getByText(/medium/i)).toBeInTheDocument();
  });

  it('shows strong strength for mixed passwords', () => {
    render(<PasswordStrength password="Password123" />);
    expect(screen.getByText(/strong/i)).toBeInTheDocument();
  });

  it('shows strong strength for complex passwords', () => {
    render(<PasswordStrength password="Password123!" />);
    expect(screen.getByText(/strong/i)).toBeInTheDocument();
  });

  it('displays progress bar with correct width', () => {
    render(<PasswordStrength password="Password123!" />);
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toBeInTheDocument();
  });

  it('shows feedback messages', () => {
    render(<PasswordStrength password="password" />);
    expect(screen.getByText(/one uppercase letter/i)).toBeInTheDocument();
    expect(screen.getByText(/one number/i)).toBeInTheDocument();
    expect(screen.getByText(/one special character/i)).toBeInTheDocument();
  });

  it('shows positive feedback for strong passwords', () => {
    render(<PasswordStrength password="StrongPassword123!@#" />);
    expect(screen.getByText(/excellent password strength/i)).toBeInTheDocument();
  });

  it('applies correct CSS classes for different strengths', () => {
    const { rerender } = render(<PasswordStrength password="weak" />);
    expect(screen.getByRole('progressbar')).toHaveClass('bg-red-500');
    
    rerender(<PasswordStrength password="password123" />);
    expect(screen.getByRole('progressbar')).toHaveClass('bg-yellow-500');
    
    rerender(<PasswordStrength password="Password123!" />);
    expect(screen.getByRole('progressbar')).toHaveClass('bg-green-500');
  });
});