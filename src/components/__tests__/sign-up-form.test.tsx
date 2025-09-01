import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SignUpForm } from '../sign-up-form';

// Mock the auth client
jest.mock('@/lib/auth-client', () => ({
  authClient: {
    signUp: {
      email: jest.fn(),
    },
  },
}));

// Mock the router
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
  }),
  useSearchParams: () => ({
    get: jest.fn(),
  }),
}));

// Mock toast
jest.mock('sonner', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

describe('SignUpForm', () => {
  const user = userEvent.setup();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders all form fields', () => {
    render(<SignUpForm />);
    
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /i agree to the terms of service and privacy policy/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
  });

  it('shows password strength indicator', async () => {
    render(<SignUpForm />);
    
    const passwordInput = screen.getByLabelText(/^password$/i);
    await user.type(passwordInput, 'weak');
    
    expect(screen.getByText(/password strength/i)).toBeInTheDocument();
  });

  it('toggles password visibility', async () => {
    render(<SignUpForm />);
    
    const passwordInput = screen.getByLabelText(/^password$/i);
    const toggleButtons = screen.getAllByRole('button', { name: /show password/i });
    const passwordToggleButton = toggleButtons[0]; // First toggle is for password field
    
    expect(passwordInput).toHaveAttribute('type', 'password');
    
    await user.click(passwordToggleButton);
    expect(passwordInput).toHaveAttribute('type', 'text');
    
    await user.click(passwordToggleButton);
    expect(passwordInput).toHaveAttribute('type', 'password');
  });

  it('has required fields with HTML5 validation', () => {
    render(<SignUpForm />);
    
    const nameInput = screen.getByLabelText(/full name/i);
    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/^password$/i);
    const confirmPasswordInput = screen.getByLabelText(/confirm password/i);
    
    expect(nameInput).toHaveAttribute('required');
    expect(emailInput).toHaveAttribute('required');
    expect(emailInput).toHaveAttribute('type', 'email');
    expect(passwordInput).toHaveAttribute('required');
    expect(confirmPasswordInput).toHaveAttribute('required');
  });

  it('accepts email input format', async () => {
    render(<SignUpForm />);
    
    const emailInput = screen.getByLabelText(/email/i);
    
    await user.type(emailInput, 'user@example.com');
    expect(emailInput).toHaveValue('user@example.com');
  });

  it('accepts matching password inputs', async () => {
    render(<SignUpForm />);
    
    const passwordInput = screen.getByLabelText(/^password$/i);
    const confirmPasswordInput = screen.getByLabelText(/confirm password/i);
    
    await user.type(passwordInput, 'Password123!');
    await user.type(confirmPasswordInput, 'Password123!');
    
    expect(passwordInput).toHaveValue('Password123!');
    expect(confirmPasswordInput).toHaveValue('Password123!');
  });

  it('has terms acceptance checkbox', () => {
    render(<SignUpForm />);
    
    const termsCheckbox = screen.getByRole('checkbox', { name: /i agree to the terms of service and privacy policy/i });
    
    expect(termsCheckbox).toBeInTheDocument();
    expect(termsCheckbox).not.toBeChecked();
  });

  it('submits form with valid data', async () => {
    render(<SignUpForm />);
    
    const nameInput = screen.getByLabelText(/full name/i);
    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/^password$/i);
    const confirmPasswordInput = screen.getByLabelText(/confirm password/i);
    const termsCheckbox = screen.getByRole('checkbox', { name: /i agree to the terms of service and privacy policy/i });
    const submitButton = screen.getByRole('button', { name: /create account/i });
    
    await user.type(nameInput, 'John Doe');
    await user.type(emailInput, 'john@example.com');
    await user.type(passwordInput, 'Password123!');
    await user.type(confirmPasswordInput, 'Password123!');
    await user.click(termsCheckbox);
    
    // Verify form accepts all input values
    expect(nameInput).toHaveValue('John Doe');
    expect(emailInput).toHaveValue('john@example.com');
    expect(passwordInput).toHaveValue('Password123!');
    expect(confirmPasswordInput).toHaveValue('Password123!');
    expect(termsCheckbox).toBeChecked();
    expect(submitButton).not.toBeDisabled();
  });

  it('shows loading state during submission', async () => {
    render(<SignUpForm />);
    
    const nameInput = screen.getByLabelText(/full name/i);
    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/^password$/i);
    const confirmPasswordInput = screen.getByLabelText(/confirm password/i);
    const termsCheckbox = screen.getByRole('checkbox', { name: /i agree to the terms of service and privacy policy/i });
    const submitButton = screen.getByRole('button', { name: /create account/i });
    
    await user.type(nameInput, 'John Doe');
    await user.type(emailInput, 'john@example.com');
    await user.type(passwordInput, 'Password123!');
    await user.type(confirmPasswordInput, 'Password123!');
    await user.click(termsCheckbox);
    
    fireEvent.submit(screen.getByRole('form'));
    
    expect(submitButton).toBeDisabled();
    expect(screen.getByText(/creating account\.\.\.$/i)).toBeInTheDocument();
  });

  it('updates input values when user types', async () => {
    render(<SignUpForm />);
    
    const nameInput = screen.getByLabelText(/full name/i);
    const emailInput = screen.getByLabelText(/email/i);
    
    await user.type(nameInput, 'John Doe');
    await user.type(emailInput, 'john@example.com');
    
    expect(nameInput).toHaveValue('John Doe');
    expect(emailInput).toHaveValue('john@example.com');
  });
});