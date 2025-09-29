import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import Profile from './Profile'
import { useAuth } from '../../contexts/AuthContext'

// Mock dependencies
jest.mock('../../contexts/AuthContext')

jest.mock('../../config/supabase', () => {
  const mockSupabase = {
    from: jest.fn(() => ({
      update: jest.fn(() => ({
        eq: jest.fn(() => ({
          select: jest.fn()
        }))
      }))
    })),
    auth: {
      updateUser: jest.fn()
    }
  }
  
  return {
    supabase: mockSupabase,
    TABLES: {
      USERS: 'users'
    }
  }
})

// Mock components
jest.mock('../Common/LoadingSpinner', () => ({ message }) => (
  <div data-testid="loading-spinner">{message}</div>
))

const mockUserProfile = {
  id: 'user123',
  email: 'john.doe@example.com',
  full_name: 'John Doe',
  role: 'tracker',
  created_at: '2024-01-15T10:00:00Z',
  updated_at: '2024-01-16T11:00:00Z'
}

const renderProfile = (authContextValue = {}) => {
  const defaultAuthContext = {
    userProfile: mockUserProfile,
    setUserProfile: jest.fn(),
    loading: false
  }

  useAuth.mockReturnValue({ ...defaultAuthContext, ...authContextValue })

  return render(<Profile />)
}

// Get the mock from the module
const { supabase: mockSupabase } = require('../../config/supabase')

describe('Profile', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    
    // Setup default successful responses
    mockSupabase.from.mockImplementation(() => ({
      update: jest.fn(() => ({
        eq: jest.fn(() => ({
          select: jest.fn().mockResolvedValue({ 
            data: [{ ...mockUserProfile, full_name: 'Updated Name' }], 
            error: null 
          })
        }))
      }))
    }))
    
    mockSupabase.auth.updateUser.mockResolvedValue({ error: null })
  })

  test('shows loading spinner when auth is loading', () => {
    renderProfile({ loading: true })
    expect(screen.getByTestId('loading-spinner')).toHaveTextContent('Loading profile...')
  })

  test('displays user profile information', () => {
    renderProfile()
    
    expect(screen.getByDisplayValue('John Doe')).toBeInTheDocument()
    expect(screen.getByDisplayValue('john.doe@example.com')).toBeInTheDocument()
    expect(screen.getByText('tracker')).toBeInTheDocument()
  })

  test('displays creation and update dates', () => {
    renderProfile()
    
    expect(screen.getByText(/Member since:/)).toBeInTheDocument()
    expect(screen.getByText(/Last updated:/)).toBeInTheDocument()
  })

  test('enables edit mode when edit button is clicked', () => {
    renderProfile()
    
    const editButton = screen.getByText('Edit Profile')
    fireEvent.click(editButton)
    
    expect(screen.getByText('Save Changes')).toBeInTheDocument()
    expect(screen.getByText('Cancel')).toBeInTheDocument()
    
    // Check that inputs are enabled
    const nameInput = screen.getByDisplayValue('John Doe')
    const emailInput = screen.getByDisplayValue('john.doe@example.com')
    expect(nameInput).not.toBeDisabled()
    expect(emailInput).not.toBeDisabled()
  })

  test('disables inputs when not in edit mode', () => {
    renderProfile()
    
    const nameInput = screen.getByDisplayValue('John Doe')
    const emailInput = screen.getByDisplayValue('john.doe@example.com')
    expect(nameInput).toBeDisabled()
    expect(emailInput).toBeDisabled()
  })

  test('cancels edit mode when cancel button is clicked', () => {
    renderProfile()
    
    // Enter edit mode
    fireEvent.click(screen.getByText('Edit Profile'))
    
    // Modify input
    const nameInput = screen.getByDisplayValue('John Doe')
    fireEvent.change(nameInput, { target: { value: 'Modified Name' } })
    
    // Cancel changes
    fireEvent.click(screen.getByText('Cancel'))
    
    // Should revert to original values and exit edit mode
    expect(screen.getByDisplayValue('John Doe')).toBeInTheDocument()
    expect(screen.getByText('Edit Profile')).toBeInTheDocument()
    expect(screen.queryByText('Save Changes')).not.toBeInTheDocument()
  })

  test('validates required fields during editing', () => {
    renderProfile()
    
    // Enter edit mode
    fireEvent.click(screen.getByText('Edit Profile'))
    
    // Clear full name
    const nameInput = screen.getByDisplayValue('John Doe')
    fireEvent.change(nameInput, { target: { value: '' } })
    
    // Try to save
    const saveButton = screen.getByText('Save Changes')
    fireEvent.click(saveButton)
    
    expect(screen.getByText('Full name is required')).toBeInTheDocument()
  })

  test('validates email format during editing', () => {
    renderProfile()
    
    // Enter edit mode
    fireEvent.click(screen.getByText('Edit Profile'))
    
    // Enter invalid email
    const emailInput = screen.getByDisplayValue('john.doe@example.com')
    fireEvent.change(emailInput, { target: { value: 'invalid-email' } })
    
    // Try to save
    fireEvent.click(screen.getByText('Save Changes'))
    
    expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument()
  })

  test('successfully saves profile changes', async () => {
    const mockSetUserProfile = jest.fn()
    renderProfile({ setUserProfile: mockSetUserProfile })
    
    // Enter edit mode
    fireEvent.click(screen.getByText('Edit Profile'))
    
    // Modify fields
    const nameInput = screen.getByDisplayValue('John Doe')
    const emailInput = screen.getByDisplayValue('john.doe@example.com')
    
    fireEvent.change(nameInput, { target: { value: 'Updated Name' } })
    fireEvent.change(emailInput, { target: { value: 'updated@example.com' } })
    
    // Save changes
    fireEvent.click(screen.getByText('Save Changes'))
    
    await waitFor(() => {
      expect(mockSupabase.from).toHaveBeenCalledWith('users')
      expect(mockSupabase.auth.updateUser).toHaveBeenCalledWith({
        email: 'updated@example.com'
      })
      expect(mockSetUserProfile).toHaveBeenCalled()
      expect(screen.getByText('Profile updated successfully!')).toBeInTheDocument()
    })
  })

  test('handles profile update error gracefully', async () => {
    // Mock error response
    mockSupabase.from.mockImplementation(() => ({
      update: jest.fn(() => ({
        eq: jest.fn(() => ({
          select: jest.fn().mockResolvedValue({ 
            data: null, 
            error: { message: 'Update failed' } 
          })
        }))
      }))
    }))
    
    // Suppress console.error for this test
    const originalError = console.error
    console.error = jest.fn()
    
    renderProfile()
    
    // Enter edit mode and modify
    fireEvent.click(screen.getByText('Edit Profile'))
    const nameInput = screen.getByDisplayValue('John Doe')
    fireEvent.change(nameInput, { target: { value: 'Updated Name' } })
    
    // Save changes
    fireEvent.click(screen.getByText('Save Changes'))
    
    await waitFor(() => {
      expect(screen.getByText('Failed to update profile. Please try again.')).toBeInTheDocument()
    })
    
    console.error = originalError
  })

  test('handles email update error gracefully', async () => {
    // Mock successful profile update but failed email update
    mockSupabase.auth.updateUser.mockResolvedValue({ 
      error: { message: 'Email update failed' } 
    })
    
    const originalError = console.error
    console.error = jest.fn()
    
    renderProfile()
    
    // Enter edit mode and modify email
    fireEvent.click(screen.getByText('Edit Profile'))
    const emailInput = screen.getByDisplayValue('john.doe@example.com')
    fireEvent.change(emailInput, { target: { value: 'new@example.com' } })
    
    // Save changes
    fireEvent.click(screen.getByText('Save Changes'))
    
    await waitFor(() => {
      expect(screen.getByText('Failed to update email. Please try again.')).toBeInTheDocument()
    })
    
    console.error = originalError
  })

  test('prevents saving when validation errors exist', () => {
    renderProfile()
    
    // Enter edit mode
    fireEvent.click(screen.getByText('Edit Profile'))
    
    // Clear required field
    const nameInput = screen.getByDisplayValue('John Doe')
    fireEvent.change(nameInput, { target: { value: '' } })
    
    // Save button should be disabled or show validation error
    fireEvent.click(screen.getByText('Save Changes'))
    
    // Should still be in edit mode with error
    expect(screen.getByText('Full name is required')).toBeInTheDocument()
    expect(screen.getByText('Save Changes')).toBeInTheDocument()
  })

  test('shows loading state during profile update', async () => {
    // Mock slow response
    mockSupabase.from.mockImplementation(() => ({
      update: jest.fn(() => ({
        eq: jest.fn(() => ({
          select: jest.fn(() => new Promise(resolve => 
            setTimeout(() => resolve({ data: [mockUserProfile], error: null }), 100)
          ))
        }))
      }))
    }))
    
    renderProfile()
    
    // Enter edit mode and save
    fireEvent.click(screen.getByText('Edit Profile'))
    fireEvent.click(screen.getByText('Save Changes'))
    
    // Should show loading state
    expect(screen.getByText('Saving...')).toBeInTheDocument()
    
    await waitFor(() => {
      expect(screen.getByText('Profile updated successfully!')).toBeInTheDocument()
    }, { timeout: 2000 })
  })

  test('displays role as read-only field', () => {
    renderProfile()
    
    // Role should be displayed but not editable
    expect(screen.getByText('tracker')).toBeInTheDocument()
    expect(screen.queryByDisplayValue('tracker')).not.toBeInTheDocument() // Not an input
  })

  test('clears success message after timeout', async () => {
    jest.useFakeTimers()
    
    renderProfile()
    
    // Enter edit mode and save
    fireEvent.click(screen.getByText('Edit Profile'))
    fireEvent.click(screen.getByText('Save Changes'))
    
    await waitFor(() => {
      expect(screen.getByText('Profile updated successfully!')).toBeInTheDocument()
    })
    
    // Fast-forward time
    jest.advanceTimersByTime(3000)
    
    await waitFor(() => {
      expect(screen.queryByText('Profile updated successfully!')).not.toBeInTheDocument()
    })
    
    jest.useRealTimers()
  })

  test('handles case when userProfile is null', () => {
    renderProfile({ userProfile: null })
    
    expect(screen.getByTestId('loading-spinner')).toHaveTextContent('Loading profile...')
  })

  test('preserves unchanged fields during update', async () => {
    const mockSetUserProfile = jest.fn()
    renderProfile({ setUserProfile: mockSetUserProfile })
    
    // Enter edit mode
    fireEvent.click(screen.getByText('Edit Profile'))
    
    // Only modify full name, leave email unchanged
    const nameInput = screen.getByDisplayValue('John Doe')
    fireEvent.change(nameInput, { target: { value: 'Updated Name' } })
    
    // Save changes
    fireEvent.click(screen.getByText('Save Changes'))
    
    await waitFor(() => {
      // Should update profile table with new name
      expect(mockSupabase.from).toHaveBeenCalledWith('users')
      
      // Should not call updateUser for email since it didn't change
      expect(mockSupabase.auth.updateUser).not.toHaveBeenCalled()
    })
  })
})