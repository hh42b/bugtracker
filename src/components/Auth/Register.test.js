import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter } from 'react-router-dom'
import Register from './Register'
import { useAuth } from '../../contexts/AuthContext'

// Mock the AuthContext
jest.mock('../../contexts/AuthContext', () => ({
  useAuth: jest.fn()
}))

// Mock react-router-dom
const mockNavigate = jest.fn()
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  Link: ({ children, to, ...props }) => (
    <a href={to} {...props}>{children}</a>
  )
}))

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  UserPlus: () => <div data-testid="user-plus-icon" />,
  User: () => <div data-testid="user-icon" />,
  Mail: () => <div data-testid="mail-icon" />,
  Lock: () => <div data-testid="lock-icon" />
}))

// Test wrapper component
const TestWrapper = ({ children }) => (
  <BrowserRouter>
    {children}
  </BrowserRouter>
)

describe('Register Component', () => {
  const mockSignUp = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    useAuth.mockReturnValue({
      signUp: mockSignUp
    })
  })

  describe('Initial Render', () => {
    test('renders registration form with all fields', () => {
      render(
        <TestWrapper>
          <Register />
        </TestWrapper>
      )

      expect(screen.getByText('Sign Up')).toBeInTheDocument()
      expect(screen.getByText('Create your account to start tracking bugs.')).toBeInTheDocument()
      expect(screen.getByPlaceholderText('Enter your full name')).toBeInTheDocument()
      expect(screen.getByPlaceholderText('Enter your email')).toBeInTheDocument()
      expect(screen.getByPlaceholderText('Enter your password')).toBeInTheDocument()
      expect(screen.getByPlaceholderText('Confirm your password')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument()
    })

    test('renders all icons correctly', () => {
      render(
        <TestWrapper>
          <Register />
        </TestWrapper>
      )

      expect(screen.getAllByTestId('user-plus-icon')).toHaveLength(2) // Title and button
      expect(screen.getByTestId('user-icon')).toBeInTheDocument()
      expect(screen.getByTestId('mail-icon')).toBeInTheDocument()
      expect(screen.getAllByTestId('lock-icon')).toHaveLength(2) // Password fields
    })

    test('renders login link', () => {
      render(
        <TestWrapper>
          <Register />
        </TestWrapper>
      )

      expect(screen.getByText('Already have an account?')).toBeInTheDocument()
      expect(screen.getByText('Sign in here')).toBeInTheDocument()
      expect(screen.getByText('Sign in here').closest('a')).toHaveAttribute('href', '/login')
    })
  })

  describe('Form Validation', () => {
    test('shows validation errors for empty fields', async () => {
      const user = userEvent.setup()
      
      render(
        <TestWrapper>
          <Register />
        </TestWrapper>
      )

      const submitButton = screen.getByRole('button', { name: /create account/i })
      await user.click(submitButton)

      expect(screen.getByText('Full name is required')).toBeInTheDocument()
      expect(screen.getByText('Email is required')).toBeInTheDocument()
      expect(screen.getByText('Password is required')).toBeInTheDocument()
      expect(screen.getByText('Please confirm your password')).toBeInTheDocument()
    })

    test('validates email format', async () => {
      const user = userEvent.setup()
      
      render(
        <TestWrapper>
          <Register />
        </TestWrapper>
      )

      const emailInput = screen.getByPlaceholderText('Enter your email')
      const submitButton = screen.getByRole('button', { name: /create account/i })

      await user.type(emailInput, 'invalid-email')
      await user.click(submitButton)

      expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument()
    })

    test('validates password length', async () => {
      const user = userEvent.setup()
      
      render(
        <TestWrapper>
          <Register />
        </TestWrapper>
      )

      const passwordInput = screen.getByPlaceholderText('Enter your password')
      const submitButton = screen.getByRole('button', { name: /create account/i })

      await user.type(passwordInput, '123')
      await user.click(submitButton)

      expect(screen.getByText('Password must be at least 6 characters')).toBeInTheDocument()
    })

    test('validates password confirmation', async () => {
      const user = userEvent.setup()
      
      render(
        <TestWrapper>
          <Register />
        </TestWrapper>
      )

      const passwordInput = screen.getByPlaceholderText('Enter your password')
      const confirmPasswordInput = screen.getByPlaceholderText('Confirm your password')
      const submitButton = screen.getByRole('button', { name: /create account/i })

      await user.type(passwordInput, 'password123')
      await user.type(confirmPasswordInput, 'different123')
      await user.click(submitButton)

      expect(screen.getByText('Passwords do not match')).toBeInTheDocument()
    })

    test('shows error styling on invalid fields', async () => {
      const user = userEvent.setup()
      
      render(
        <TestWrapper>
          <Register />
        </TestWrapper>
      )

      const submitButton = screen.getByRole('button', { name: /create account/i })
      await user.click(submitButton)

      const fullNameInput = screen.getByPlaceholderText('Enter your full name')
      const emailInput = screen.getByPlaceholderText('Enter your email')
      const passwordInput = screen.getByPlaceholderText('Enter your password')
      const confirmPasswordInput = screen.getByPlaceholderText('Confirm your password')

      expect(fullNameInput).toHaveClass('error')
      expect(emailInput).toHaveClass('error')
      expect(passwordInput).toHaveClass('error')
      expect(confirmPasswordInput).toHaveClass('error')
    })
  })

  describe('Form Input Handling', () => {
    test('updates form data on input change', async () => {
      const user = userEvent.setup()
      
      render(
        <TestWrapper>
          <Register />
        </TestWrapper>
      )

      const fullNameInput = screen.getByPlaceholderText('Enter your full name')
      const emailInput = screen.getByPlaceholderText('Enter your email')
      const passwordInput = screen.getByPlaceholderText('Enter your password')
      const confirmPasswordInput = screen.getByPlaceholderText('Confirm your password')

      await user.type(fullNameInput, 'John Doe')
      await user.type(emailInput, 'john@example.com')
      await user.type(passwordInput, 'password123')
      await user.type(confirmPasswordInput, 'password123')

      expect(fullNameInput).toHaveValue('John Doe')
      expect(emailInput).toHaveValue('john@example.com')
      expect(passwordInput).toHaveValue('password123')
      expect(confirmPasswordInput).toHaveValue('password123')
    })

    test('clears validation errors on valid input', async () => {
      const user = userEvent.setup()
      
      render(
        <TestWrapper>
          <Register />
        </TestWrapper>
      )

      const emailInput = screen.getByPlaceholderText('Enter your email')
      const submitButton = screen.getByRole('button', { name: /create account/i })

      // First show error
      await user.click(submitButton)
      expect(screen.getByText('Email is required')).toBeInTheDocument()

      // Then fix it
      await user.type(emailInput, 'john@example.com')
      await user.click(submitButton)
      expect(screen.queryByText('Email is required')).not.toBeInTheDocument()
    })
  })

  describe('Form Submission', () => {
    test('submits form with valid data', async () => {
      const user = userEvent.setup()
      mockSignUp.mockResolvedValue({ data: { user: { id: '1' } }, error: null })
      
      render(
        <TestWrapper>
          <Register />
        </TestWrapper>
      )

      // Fill form
      await user.type(screen.getByPlaceholderText('Enter your full name'), 'John Doe')
      await user.type(screen.getByPlaceholderText('Enter your email'), 'john@example.com')
      await user.type(screen.getByPlaceholderText('Enter your password'), 'password123')
      await user.type(screen.getByPlaceholderText('Confirm your password'), 'password123')

      // Submit form
      await user.click(screen.getByRole('button', { name: /create account/i }))

      expect(mockSignUp).toHaveBeenCalledWith('john@example.com', 'password123', 'John Doe')
    })

    test('shows loading state during submission', async () => {
      const user = userEvent.setup()
      mockSignUp.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)))
      
      render(
        <TestWrapper>
          <Register />
        </TestWrapper>
      )

      // Fill form
      await user.type(screen.getByPlaceholderText('Enter your full name'), 'John Doe')
      await user.type(screen.getByPlaceholderText('Enter your email'), 'john@example.com')
      await user.type(screen.getByPlaceholderText('Enter your password'), 'password123')
      await user.type(screen.getByPlaceholderText('Confirm your password'), 'password123')

      // Submit form
      await user.click(screen.getByRole('button', { name: /create account/i }))

      // Check loading state
      expect(screen.getByText('Creating Account...')).toBeInTheDocument()
      expect(screen.getByRole('button')).toBeDisabled()
      
      // Check inputs are disabled
      expect(screen.getByPlaceholderText('Enter your full name')).toBeDisabled()
      expect(screen.getByPlaceholderText('Enter your email')).toBeDisabled()
      expect(screen.getByPlaceholderText('Enter your password')).toBeDisabled()
      expect(screen.getByPlaceholderText('Confirm your password')).toBeDisabled()
    })

    test('handles signup error from auth context', async () => {
      const user = userEvent.setup()
      mockSignUp.mockResolvedValue({ 
        data: null, 
        error: { message: 'Email already exists' } 
      })
      
      render(
        <TestWrapper>
          <Register />
        </TestWrapper>
      )

      // Fill and submit form
      await user.type(screen.getByPlaceholderText('Enter your full name'), 'John Doe')
      await user.type(screen.getByPlaceholderText('Enter your email'), 'john@example.com')
      await user.type(screen.getByPlaceholderText('Enter your password'), 'password123')
      await user.type(screen.getByPlaceholderText('Confirm your password'), 'password123')
      await user.click(screen.getByRole('button', { name: /create account/i }))

      await waitFor(() => {
        expect(screen.getByText('Email already exists')).toBeInTheDocument()
      })
    })

    test('handles unexpected error during submission', async () => {
      const user = userEvent.setup()
      mockSignUp.mockRejectedValue(new Error('Network error'))
      
      render(
        <TestWrapper>
          <Register />
        </TestWrapper>
      )

      // Fill and submit form
      await user.type(screen.getByPlaceholderText('Enter your full name'), 'John Doe')
      await user.type(screen.getByPlaceholderText('Enter your email'), 'john@example.com')
      await user.type(screen.getByPlaceholderText('Enter your password'), 'password123')
      await user.type(screen.getByPlaceholderText('Confirm your password'), 'password123')
      await user.click(screen.getByRole('button', { name: /create account/i }))

      await waitFor(() => {
        expect(screen.getByText('An unexpected error occurred')).toBeInTheDocument()
      })
    })
  })

  describe('Success State', () => {
    test('shows success message after successful registration', async () => {
      const user = userEvent.setup()
      mockSignUp.mockResolvedValue({ data: { user: { id: '1' } }, error: null })
      
      render(
        <TestWrapper>
          <Register />
        </TestWrapper>
      )

      // Fill and submit form
      await user.type(screen.getByPlaceholderText('Enter your full name'), 'John Doe')
      await user.type(screen.getByPlaceholderText('Enter your email'), 'john@example.com')
      await user.type(screen.getByPlaceholderText('Enter your password'), 'password123')
      await user.type(screen.getByPlaceholderText('Confirm your password'), 'password123')
      await user.click(screen.getByRole('button', { name: /create account/i }))

      await waitFor(() => {
        expect(screen.getByText('Registration Successful!')).toBeInTheDocument()
        expect(screen.getByText(/Please check your email to verify your account/)).toBeInTheDocument()
        expect(screen.getByText('Go to Login')).toBeInTheDocument()
      })
    })

    test('redirects to login page after successful registration', async () => {
      const user = userEvent.setup()
      jest.useFakeTimers()
      mockSignUp.mockResolvedValue({ data: { user: { id: '1' } }, error: null })
      
      render(
        <TestWrapper>
          <Register />
        </TestWrapper>
      )

      // Fill and submit form
      await user.type(screen.getByPlaceholderText('Enter your full name'), 'John Doe')
      await user.type(screen.getByPlaceholderText('Enter your email'), 'john@example.com')
      await user.type(screen.getByPlaceholderText('Enter your password'), 'password123')
      await user.type(screen.getByPlaceholderText('Confirm your password'), 'password123')
      await user.click(screen.getByRole('button', { name: /create account/i }))

      await waitFor(() => {
        expect(screen.getByText('Registration Successful!')).toBeInTheDocument()
      })

      // Fast-forward timer
      jest.advanceTimersByTime(3000)
      
      expect(mockNavigate).toHaveBeenCalledWith('/login')
      
      jest.useRealTimers()
    })

    test('allows manual navigation to login from success page', async () => {
      const user = userEvent.setup()
      mockSignUp.mockResolvedValue({ data: { user: { id: '1' } }, error: null })
      
      render(
        <TestWrapper>
          <Register />
        </TestWrapper>
      )

      // Fill and submit form
      await user.type(screen.getByPlaceholderText('Enter your full name'), 'John Doe')
      await user.type(screen.getByPlaceholderText('Enter your email'), 'john@example.com')
      await user.type(screen.getByPlaceholderText('Enter your password'), 'password123')
      await user.type(screen.getByPlaceholderText('Confirm your password'), 'password123')
      await user.click(screen.getByRole('button', { name: /create account/i }))

      await waitFor(() => {
        const loginLink = screen.getByText('Go to Login')
        expect(loginLink.closest('a')).toHaveAttribute('href', '/login')
      })
    })
  })

  describe('Edge Cases', () => {
    test('prevents form submission when validation fails', async () => {
      const user = userEvent.setup()
      
      render(
        <TestWrapper>
          <Register />
        </TestWrapper>
      )

      await user.click(screen.getByRole('button', { name: /create account/i }))
      expect(mockSignUp).not.toHaveBeenCalled()
    })

    test('handles form submission with preventDefault', async () => {
      const user = userEvent.setup()
      mockSignUp.mockResolvedValue({ data: { user: { id: '1' } }, error: null })
      
      render(
        <TestWrapper>
          <Register />
        </TestWrapper>
      )

      const form = screen.getByRole('button', { name: /create account/i }).closest('form')
      const preventDefaultSpy = jest.fn()

      // Fill form
      await user.type(screen.getByPlaceholderText('Enter your full name'), 'John Doe')
      await user.type(screen.getByPlaceholderText('Enter your email'), 'john@example.com')
      await user.type(screen.getByPlaceholderText('Enter your password'), 'password123')
      await user.type(screen.getByPlaceholderText('Confirm your password'), 'password123')

      // Mock preventDefault
      const originalPreventDefault = Event.prototype.preventDefault
      Event.prototype.preventDefault = preventDefaultSpy

      await user.click(screen.getByRole('button', { name: /create account/i }))

      expect(preventDefaultSpy).toHaveBeenCalled()

      // Restore
      Event.prototype.preventDefault = originalPreventDefault
    })
  })
})