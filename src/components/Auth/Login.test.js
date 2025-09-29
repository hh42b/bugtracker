import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter } from 'react-router-dom'
import Login from './Login'
import { useAuth } from '../../contexts/AuthContext'

// Mock the AuthContext
jest.mock('../../contexts/AuthContext')

// Mock react-router-dom
const mockNavigate = jest.fn()
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  Link: ({ to, children, ...props }) => <a href={to} {...props}>{children}</a>
}))

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  Mail: ({ size }) => <span data-testid="mail-icon" data-size={size}>📧</span>,
  Lock: ({ size }) => <span data-testid="lock-icon" data-size={size}>🔒</span>,
  LogIn: ({ size, color }) => <span data-testid="login-icon" data-size={size} data-color={color}>🔑</span>
}))

const renderLogin = () => {
  return render(
    <BrowserRouter>
      <Login />
    </BrowserRouter>
  )
}

describe('Login', () => {
  const mockSignIn = jest.fn()
  
  beforeEach(() => {
    useAuth.mockReturnValue({
      signIn: mockSignIn
    })
    mockNavigate.mockClear()
    mockSignIn.mockClear()
  })

  test('renders login form correctly', () => {
    renderLogin()
    
    expect(screen.getByText('Sign In')).toBeInTheDocument()
    expect(screen.getByText('Welcome back! Please sign in to your account.')).toBeInTheDocument()
    expect(screen.getByLabelText(/Email Address/)).toBeInTheDocument()
    expect(screen.getByLabelText(/Password/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Sign In/ })).toBeInTheDocument()
    expect(screen.getByText('Sign up here')).toBeInTheDocument()
  })

  test('handles email input changes', async () => {
    const user = userEvent.setup()
    renderLogin()
    
    const emailInput = screen.getByLabelText(/Email Address/)
    await user.type(emailInput, 'test@example.com')
    
    expect(emailInput).toHaveValue('test@example.com')
  })

  test('handles password input changes', async () => {
    const user = userEvent.setup()
    renderLogin()
    
    const passwordInput = screen.getByLabelText(/Password/)
    await user.type(passwordInput, 'password123')
    
    expect(passwordInput).toHaveValue('password123')
  })

  test('validates required email field', async () => {
    const user = userEvent.setup()
    renderLogin()
    
    const submitButton = screen.getByRole('button', { name: /Sign In/ })
    await user.click(submitButton)
    
    expect(screen.getByText('Email is required')).toBeInTheDocument()
  })

  test('validates email format', async () => {
    const user = userEvent.setup()
    renderLogin()
    
    const emailInput = screen.getByLabelText(/Email Address/)
    const submitButton = screen.getByRole('button', { name: /Sign In/ })
    
    await user.type(emailInput, 'invalid-email')
    await user.click(submitButton)
    
    expect(screen.getByText('Email is invalid')).toBeInTheDocument()
  })

  test('validates required password field', async () => {
    const user = userEvent.setup()
    renderLogin()
    
    const emailInput = screen.getByLabelText(/Email Address/)
    const submitButton = screen.getByRole('button', { name: /Sign In/ })
    
    await user.type(emailInput, 'test@example.com')
    await user.click(submitButton)
    
    expect(screen.getByText('Password is required')).toBeInTheDocument()
  })

  test('clears field errors when user starts typing', async () => {
    const user = userEvent.setup()
    renderLogin()
    
    const submitButton = screen.getByRole('button', { name: /Sign In/ })
    await user.click(submitButton)
    
    expect(screen.getByText('Email is required')).toBeInTheDocument()
    
    const emailInput = screen.getByLabelText(/Email Address/)
    await user.type(emailInput, 't')
    
    expect(screen.queryByText('Email is required')).not.toBeInTheDocument()
  })

  test('submits form with valid data', async () => {
    const user = userEvent.setup()
    mockSignIn.mockResolvedValue({ data: { user: { id: '123' } }, error: null })
    
    renderLogin()
    
    const emailInput = screen.getByLabelText(/Email Address/)
    const passwordInput = screen.getByLabelText(/Password/)
    const submitButton = screen.getByRole('button', { name: /Sign In/ })
    
    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, 'password123')
    await user.click(submitButton)
    
    expect(mockSignIn).toHaveBeenCalledWith('test@example.com', 'password123')
  })

  test('navigates to dashboard on successful login', async () => {
    const user = userEvent.setup()
    mockSignIn.mockResolvedValue({ data: { user: { id: '123' } }, error: null })
    
    renderLogin()
    
    const emailInput = screen.getByLabelText(/Email Address/)
    const passwordInput = screen.getByLabelText(/Password/)
    const submitButton = screen.getByRole('button', { name: /Sign In/ })
    
    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, 'password123')
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard')
    })
  })

  test('displays error message on login failure', async () => {
    const user = userEvent.setup()
    mockSignIn.mockResolvedValue({ data: null, error: { message: 'Invalid credentials' } })
    
    renderLogin()
    
    const emailInput = screen.getByLabelText(/Email Address/)
    const passwordInput = screen.getByLabelText(/Password/)
    const submitButton = screen.getByRole('button', { name: /Sign In/ })
    
    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, 'wrongpassword')
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText('Invalid credentials')).toBeInTheDocument()
    })
  })

  test('handles unexpected errors', async () => {
    const user = userEvent.setup()
    mockSignIn.mockRejectedValue(new Error('Network error'))
    
    renderLogin()
    
    const emailInput = screen.getByLabelText(/Email Address/)
    const passwordInput = screen.getByLabelText(/Password/)
    const submitButton = screen.getByRole('button', { name: /Sign In/ })
    
    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, 'password123')
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText('An unexpected error occurred')).toBeInTheDocument()
    })
  })

  test('shows loading state during sign in', async () => {
    const user = userEvent.setup()
    mockSignIn.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)))
    
    renderLogin()
    
    const emailInput = screen.getByLabelText(/Email Address/)
    const passwordInput = screen.getByLabelText(/Password/)
    const submitButton = screen.getByRole('button', { name: /Sign In/ })
    
    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, 'password123')
    await user.click(submitButton)
    
    expect(screen.getByText('Signing In...')).toBeInTheDocument()
    expect(submitButton).toBeDisabled()
    expect(emailInput).toBeDisabled()
    expect(passwordInput).toBeDisabled()
  })

  test('disables form fields during loading', async () => {
    const user = userEvent.setup()
    mockSignIn.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)))
    
    renderLogin()
    
    const emailInput = screen.getByLabelText(/Email Address/)
    const passwordInput = screen.getByLabelText(/Password/)
    const submitButton = screen.getByRole('button', { name: /Sign In/ })
    
    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, 'password123')
    await user.click(submitButton)
    
    expect(emailInput).toBeDisabled()
    expect(passwordInput).toBeDisabled()
    expect(submitButton).toBeDisabled()
  })

  test('has link to register page', () => {
    renderLogin()
    
    const registerLink = screen.getByText('Sign up here')
    expect(registerLink.closest('a')).toHaveAttribute('href', '/register')
  })

  test('renders icons correctly', () => {
    renderLogin()
    
    expect(screen.getAllByTestId('login-icon')).toHaveLength(2) // One in title, one in button
    expect(screen.getByTestId('mail-icon')).toBeInTheDocument()
    expect(screen.getByTestId('lock-icon')).toBeInTheDocument()
  })

  test('applies error styling to fields with errors', async () => {
    const user = userEvent.setup()
    renderLogin()
    
    const submitButton = screen.getByRole('button', { name: /Sign In/ })
    await user.click(submitButton)
    
    const emailInput = screen.getByLabelText(/Email Address/)
    const passwordInput = screen.getByLabelText(/Password/)
    
    expect(emailInput).toHaveClass('error')
    expect(passwordInput).toHaveClass('error')
  })

  test('removes error styling when errors are cleared', async () => {
    const user = userEvent.setup()
    renderLogin()
    
    const submitButton = screen.getByRole('button', { name: /Sign In/ })
    await user.click(submitButton)
    
    const emailInput = screen.getByLabelText(/Email Address/)
    expect(emailInput).toHaveClass('error')
    
    await user.type(emailInput, 'test@example.com')
    expect(emailInput).not.toHaveClass('error')
  })

  test('validates form and prevents submission with invalid data', async () => {
    const user = userEvent.setup()
    renderLogin()
    
    const emailInput = screen.getByLabelText(/Email Address/)
    const submitButton = screen.getByRole('button', { name: /Sign In/ })
    
    await user.type(emailInput, 'invalid-email')
    await user.click(submitButton)
    
    expect(mockSignIn).not.toHaveBeenCalled()
  })

  test('form submission triggers validation', async () => {
    renderLogin()
    
    const form = screen.getByRole('button', { name: /Sign In/ }).closest('form')
    fireEvent.submit(form)
    
    expect(screen.getByText('Email is required')).toBeInTheDocument()
    expect(screen.getByText('Password is required')).toBeInTheDocument()
  })
})