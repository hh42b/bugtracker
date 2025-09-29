import React from 'react'
import { render, screen, act, waitFor } from '@testing-library/react'
import { AuthProvider, useAuth } from './AuthContext'

// Mock Supabase
const mockSupabase = {
  auth: {
    getSession: jest.fn(),
    onAuthStateChange: jest.fn(),
    signUp: jest.fn(),
    signInWithPassword: jest.fn(),
    signOut: jest.fn()
  },
  from: jest.fn(() => ({
    select: jest.fn(() => ({
      eq: jest.fn(() => ({
        single: jest.fn()
      }))
    })),
    update: jest.fn(() => ({
      eq: jest.fn(() => ({
        select: jest.fn(() => ({
          single: jest.fn()
        }))
      }))
    }))
  }))
}

jest.mock('../config/supabase', () => ({
  supabase: mockSupabase,
  TABLES: {
    USERS: 'users'
  }
}))

// Test component to access the context
const TestComponent = () => {
  const auth = useAuth()
  return (
    <div>
      <span data-testid="user">{auth.user ? 'logged-in' : 'not-logged-in'}</span>
      <span data-testid="loading">{auth.loading ? 'loading' : 'not-loading'}</span>
      <span data-testid="userProfile">{auth.userProfile ? 'has-profile' : 'no-profile'}</span>
      <button onClick={() => auth.signIn('test@example.com', 'password')}>Sign In</button>
      <button onClick={() => auth.signOut()}>Sign Out</button>
      <button onClick={() => auth.signUp('test@example.com', 'password', 'Test User')}>Sign Up</button>
      <span data-testid="isAdmin">{auth.isAdmin() ? 'admin' : 'not-admin'}</span>
      <span data-testid="isTracker">{auth.isTracker() ? 'tracker' : 'not-tracker'}</span>
    </div>
  )
}

describe('AuthContext', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    // Mock successful subscription
    mockSupabase.auth.onAuthStateChange.mockReturnValue({
      data: {
        subscription: {
          unsubscribe: jest.fn()
        }
      }
    })
  })

  test('provides initial state', async () => {
    mockSupabase.auth.getSession.mockResolvedValue({ data: { session: null } })
    
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    )
    
    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('not-logged-in')
      expect(screen.getByTestId('loading')).toHaveTextContent('not-loading')
      expect(screen.getByTestId('userProfile')).toHaveTextContent('no-profile')
    })
  })

  test('handles existing session on load', async () => {
    const mockUser = { id: '123', email: 'test@example.com' }
    const mockProfile = { id: '123', role: 'tracker' }
    
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: { user: mockUser } }
    })
    
    mockSupabase.from.mockReturnValue({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn().mockResolvedValue({ data: mockProfile, error: null })
        }))
      }))
    })
    
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    )
    
    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('logged-in')
      expect(screen.getByTestId('userProfile')).toHaveTextContent('has-profile')
      expect(screen.getByTestId('isTracker')).toHaveTextContent('tracker')
    })
  })

  test('handles admin user role correctly', async () => {
    const mockUser = { id: '123', email: 'admin@example.com' }
    const mockProfile = { id: '123', role: 'admin' }
    
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: { user: mockUser } }
    })
    
    mockSupabase.from.mockReturnValue({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn().mockResolvedValue({ data: mockProfile, error: null })
        }))
      }))
    })
    
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    )
    
    await waitFor(() => {
      expect(screen.getByTestId('isAdmin')).toHaveTextContent('admin')
      expect(screen.getByTestId('isTracker')).toHaveTextContent('not-tracker')
    })
  })

  test('signIn function works correctly', async () => {
    const mockAuthResponse = {
      data: { user: { id: '123' } },
      error: null
    }
    
    mockSupabase.auth.signInWithPassword.mockResolvedValue(mockAuthResponse)
    mockSupabase.auth.getSession.mockResolvedValue({ data: { session: null } })
    
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    )
    
    await act(async () => {
      const signInButton = screen.getByText('Sign In')
      signInButton.click()
    })
    
    expect(mockSupabase.auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password'
    })
  })

  test('signUp function works correctly', async () => {
    const mockAuthResponse = {
      data: { user: { id: '123' } },
      error: null
    }
    
    mockSupabase.auth.signUp.mockResolvedValue(mockAuthResponse)
    mockSupabase.auth.getSession.mockResolvedValue({ data: { session: null } })
    
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    )
    
    await act(async () => {
      const signUpButton = screen.getByText('Sign Up')
      signUpButton.click()
    })
    
    expect(mockSupabase.auth.signUp).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password',
      options: {
        data: {
          full_name: 'Test User',
          role: 'tracker'
        }
      }
    })
  })

  test('signOut function works correctly', async () => {
    mockSupabase.auth.signOut.mockResolvedValue({ error: null })
    mockSupabase.auth.getSession.mockResolvedValue({ data: { session: null } })
    
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    )
    
    await act(async () => {
      const signOutButton = screen.getByText('Sign Out')
      signOutButton.click()
    })
    
    expect(mockSupabase.auth.signOut).toHaveBeenCalled()
  })

  test('throws error when useAuth is used outside AuthProvider', () => {
    // Suppress console.error for this test
    const originalError = console.error
    console.error = jest.fn()
    
    expect(() => {
      render(<TestComponent />)
    }).toThrow('useAuth must be used within an AuthProvider')
    
    console.error = originalError
  })

  test('handles auth state changes', async () => {
    mockSupabase.auth.getSession.mockResolvedValue({ data: { session: null } })
    
    let authStateChangeCallback
    mockSupabase.auth.onAuthStateChange.mockImplementation((callback) => {
      authStateChangeCallback = callback
      return { data: { subscription: { unsubscribe: jest.fn() } } }
    })
    
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    )
    
    // Simulate auth state change
    const mockUser = { id: '123', email: 'test@example.com' }
    await act(async () => {
      authStateChangeCallback('SIGNED_IN', { user: mockUser })
    })
    
    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('logged-in')
    })
  })

  test('handles profile fetch error gracefully', async () => {
    const mockUser = { id: '123', email: 'test@example.com' }
    
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: { user: mockUser } }
    })
    
    mockSupabase.from.mockReturnValue({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn().mockResolvedValue({ data: null, error: new Error('Profile not found') })
        }))
      }))
    })
    
    // Suppress console.error for this test
    const originalError = console.error
    console.error = jest.fn()
    
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    )
    
    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('logged-in')
      expect(screen.getByTestId('userProfile')).toHaveTextContent('no-profile')
    })
    
    console.error = originalError
  })
})