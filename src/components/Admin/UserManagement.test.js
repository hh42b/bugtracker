import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import UserManagement from './UserManagement'
import { useAuth } from '../../contexts/AuthContext'

// Mock dependencies
jest.mock('../../contexts/AuthContext')

jest.mock('../../config/supabase', () => {
  const mockSupabase = {
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        order: jest.fn()
      })),
      update: jest.fn(() => ({
        eq: jest.fn(() => ({
          select: jest.fn()
        }))
      })),
      delete: jest.fn(() => ({
        eq: jest.fn()
      }))
    }))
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
jest.mock('../Common/Modal', () => ({ isOpen, children, title, onClose }) => 
  isOpen ? (
    <div data-testid="modal">
      <div data-testid="modal-title">{title}</div>
      <button onClick={onClose} data-testid="modal-close">Close</button>
      {children}
    </div>
  ) : null
)

const mockUsers = [
  {
    id: 'user1',
    email: 'admin@example.com',
    full_name: 'Admin User',
    role: 'admin',
    created_at: '2024-01-10T10:00:00Z',
    updated_at: '2024-01-15T11:00:00Z'
  },
  {
    id: 'user2',
    email: 'manager@example.com',
    full_name: 'Manager User',
    role: 'manager',
    created_at: '2024-01-12T10:00:00Z',
    updated_at: '2024-01-14T11:00:00Z'
  },
  {
    id: 'user3',
    email: 'tracker@example.com',
    full_name: 'Tracker User',
    role: 'tracker',
    created_at: '2024-01-14T10:00:00Z',
    updated_at: '2024-01-16T11:00:00Z'
  }
]

const mockCurrentUser = {
  id: 'admin-user',
  role: 'admin',
  email: 'current@example.com',
  full_name: 'Current Admin'
}

const renderUserManagement = (authContextValue = {}) => {
  const defaultAuthContext = {
    userProfile: mockCurrentUser
  }

  useAuth.mockReturnValue({ ...defaultAuthContext, ...authContextValue })

  return render(<UserManagement />)
}

// Get the mock from the module
const { supabase: mockSupabase } = require('../../config/supabase')

describe('UserManagement', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    
    // Setup default successful responses
    const mockQuery = {
      order: jest.fn().mockResolvedValue({ data: mockUsers, error: null })
    }
    
    mockSupabase.from.mockImplementation(() => ({
      select: jest.fn(() => mockQuery),
      update: jest.fn(() => ({
        eq: jest.fn(() => ({
          select: jest.fn().mockResolvedValue({ 
            data: [{ ...mockUsers[0], role: 'manager' }], 
            error: null 
          })
        }))
      })),
      delete: jest.fn(() => ({
        eq: jest.fn().mockResolvedValue({ error: null })
      }))
    }))
  })

  test('renders loading spinner initially', () => {
    renderUserManagement()
    expect(screen.getByTestId('loading-spinner')).toHaveTextContent('Loading users...')
  })

  test('displays user list when loaded successfully', async () => {
    renderUserManagement()

    await waitFor(() => {
      expect(screen.getByText('User Management')).toBeInTheDocument()
      expect(screen.getByText('Admin User')).toBeInTheDocument()
      expect(screen.getByText('Manager User')).toBeInTheDocument()
      expect(screen.getByText('Tracker User')).toBeInTheDocument()
    })
  })

  test('displays user information in table format', async () => {
    renderUserManagement()

    await waitFor(() => {
      // Check table headers
      expect(screen.getByText('Name')).toBeInTheDocument()
      expect(screen.getByText('Email')).toBeInTheDocument()
      expect(screen.getByText('Role')).toBeInTheDocument()
      expect(screen.getByText('Created')).toBeInTheDocument()
      expect(screen.getByText('Actions')).toBeInTheDocument()
      
      // Check user data
      expect(screen.getByText('admin@example.com')).toBeInTheDocument()
      expect(screen.getByText('manager@example.com')).toBeInTheDocument()
      expect(screen.getByText('tracker@example.com')).toBeInTheDocument()
    })
  })

  test('displays role badges with correct styling', async () => {
    renderUserManagement()

    await waitFor(() => {
      const adminBadge = screen.getByText('admin')
      const managerBadge = screen.getByText('manager')
      const trackerBadge = screen.getByText('tracker')
      
      expect(adminBadge).toHaveClass('badge-danger')
      expect(managerBadge).toHaveClass('badge-warning')
      expect(trackerBadge).toHaveClass('badge-primary')
    })
  })

  test('shows edit and delete buttons for each user', async () => {
    renderUserManagement()

    await waitFor(() => {
      const editButtons = screen.getAllByText('Edit')
      const deleteButtons = screen.getAllByText('Delete')
      
      expect(editButtons).toHaveLength(3)
      expect(deleteButtons).toHaveLength(3)
    })
  })

  test('opens edit modal when edit button is clicked', async () => {
    renderUserManagement()

    await waitFor(() => {
      const editButtons = screen.getAllByText('Edit')
      fireEvent.click(editButtons[0])
    })

    expect(screen.getByTestId('modal-title')).toHaveTextContent('Edit User Role')
    expect(screen.getByText('Admin User')).toBeInTheDocument()
    expect(screen.getByText('admin@example.com')).toBeInTheDocument()
  })

  test('allows changing user role in edit modal', async () => {
    renderUserManagement()

    await waitFor(() => {
      const editButtons = screen.getAllByText('Edit')
      fireEvent.click(editButtons[0])
    })

    const roleSelect = screen.getByDisplayValue('admin')
    fireEvent.change(roleSelect, { target: { value: 'manager' } })

    const saveButton = screen.getByText('Save Changes')
    fireEvent.click(saveButton)

    await waitFor(() => {
      expect(mockSupabase.from).toHaveBeenCalledWith('users')
    })
  })

  test('opens delete confirmation modal when delete button is clicked', async () => {
    renderUserManagement()

    await waitFor(() => {
      const deleteButtons = screen.getAllByText('Delete')
      fireEvent.click(deleteButtons[1]) // Delete second user
    })

    expect(screen.getByTestId('modal-title')).toHaveTextContent('Delete User')
    expect(screen.getByText(/Are you sure you want to delete/)).toBeInTheDocument()
    expect(screen.getByText('Manager User')).toBeInTheDocument()
  })

  test('confirms user deletion when confirmed', async () => {
    renderUserManagement()

    await waitFor(() => {
      const deleteButtons = screen.getAllByText('Delete')
      fireEvent.click(deleteButtons[1])
    })

    const confirmButton = screen.getByText('Delete User')
    fireEvent.click(confirmButton)

    await waitFor(() => {
      expect(mockSupabase.from).toHaveBeenCalledWith('users')
    })
  })

  test('prevents deleting current user', async () => {
    // Mock current user as one of the users in the list
    renderUserManagement({ 
      userProfile: { ...mockCurrentUser, id: 'user1' } 
    })

    await waitFor(() => {
      const deleteButtons = screen.getAllByText('Delete')
      // First user's delete button should be disabled
      expect(deleteButtons[0]).toBeDisabled()
    })
  })

  test('handles fetch users error gracefully', async () => {
    const mockErrorQuery = {
      order: jest.fn().mockResolvedValue({ 
        data: null, 
        error: { message: 'Failed to fetch users' } 
      })
    }
    
    mockSupabase.from.mockImplementation(() => ({
      select: jest.fn(() => mockErrorQuery)
    }))

    const originalError = console.error
    console.error = jest.fn()

    renderUserManagement()

    await waitFor(() => {
      expect(screen.getByText('Error loading users. Please try again.')).toBeInTheDocument()
      expect(screen.getByText('Retry')).toBeInTheDocument()
    })

    console.error = originalError
  })

  test('retries loading users when retry button is clicked', async () => {
    // First call fails
    const mockErrorQuery = {
      order: jest.fn().mockResolvedValue({ 
        data: null, 
        error: { message: 'Failed to fetch users' } 
      })
    }
    
    // Second call succeeds
    const mockSuccessQuery = {
      order: jest.fn().mockResolvedValue({ data: mockUsers, error: null })
    }

    let callCount = 0
    mockSupabase.from.mockImplementation(() => ({
      select: jest.fn(() => {
        callCount++
        return callCount === 1 ? mockErrorQuery : mockSuccessQuery
      })
    }))

    const originalError = console.error
    console.error = jest.fn()

    renderUserManagement()

    await waitFor(() => {
      expect(screen.getByText('Retry')).toBeInTheDocument()
    })

    fireEvent.click(screen.getByText('Retry'))

    await waitFor(() => {
      expect(screen.getByText('User Management')).toBeInTheDocument()
      expect(screen.getByText('Admin User')).toBeInTheDocument()
    })

    console.error = originalError
  })

  test('handles role update error gracefully', async () => {
    const mockErrorUpdate = {
      update: jest.fn(() => ({
        eq: jest.fn(() => ({
          select: jest.fn().mockResolvedValue({ 
            data: null, 
            error: { message: 'Update failed' } 
          })
        }))
      }))
    }
    
    mockSupabase.from.mockImplementation((table) => {
      if (table === 'users') {
        return {
          select: jest.fn(() => ({
            order: jest.fn().mockResolvedValue({ data: mockUsers, error: null })
          })),
          ...mockErrorUpdate
        }
      }
      return mockErrorUpdate
    })

    const originalError = console.error
    console.error = jest.fn()

    renderUserManagement()

    await waitFor(() => {
      const editButtons = screen.getAllByText('Edit')
      fireEvent.click(editButtons[0])
    })

    const roleSelect = screen.getByDisplayValue('admin')
    fireEvent.change(roleSelect, { target: { value: 'manager' } })
    fireEvent.click(screen.getByText('Save Changes'))

    await waitFor(() => {
      expect(screen.getByText('Failed to update user role')).toBeInTheDocument()
    })

    console.error = originalError
  })

  test('handles user deletion error gracefully', async () => {
    const mockErrorDelete = {
      delete: jest.fn(() => ({
        eq: jest.fn().mockResolvedValue({ error: { message: 'Delete failed' } })
      }))
    }
    
    mockSupabase.from.mockImplementation((table) => {
      if (table === 'users') {
        return {
          select: jest.fn(() => ({
            order: jest.fn().mockResolvedValue({ data: mockUsers, error: null })
          })),
          ...mockErrorDelete
        }
      }
      return mockErrorDelete
    })

    const originalError = console.error
    console.error = jest.fn()

    renderUserManagement()

    await waitFor(() => {
      const deleteButtons = screen.getAllByText('Delete')
      fireEvent.click(deleteButtons[1])
    })

    fireEvent.click(screen.getByText('Delete User'))

    await waitFor(() => {
      expect(screen.getByText('Failed to delete user')).toBeInTheDocument()
    })

    console.error = originalError
  })

  test('filters users by role', async () => {
    renderUserManagement()

    await waitFor(() => {
      expect(screen.getByText('Admin User')).toBeInTheDocument()
      expect(screen.getByText('Manager User')).toBeInTheDocument()
      expect(screen.getByText('Tracker User')).toBeInTheDocument()
    })

    // Filter by manager role
    const roleFilter = screen.getByDisplayValue('all')
    fireEvent.change(roleFilter, { target: { value: 'manager' } })

    expect(screen.queryByText('Admin User')).not.toBeInTheDocument()
    expect(screen.getByText('Manager User')).toBeInTheDocument()
    expect(screen.queryByText('Tracker User')).not.toBeInTheDocument()
  })

  test('searches users by name or email', async () => {
    renderUserManagement()

    await waitFor(() => {
      expect(screen.getByText('Admin User')).toBeInTheDocument()
      expect(screen.getByText('Manager User')).toBeInTheDocument()
      expect(screen.getByText('Tracker User')).toBeInTheDocument()
    })

    const searchInput = screen.getByPlaceholderText('Search users...')
    fireEvent.change(searchInput, { target: { value: 'admin' } })

    expect(screen.getByText('Admin User')).toBeInTheDocument()
    expect(screen.queryByText('Manager User')).not.toBeInTheDocument()
    expect(screen.queryByText('Tracker User')).not.toBeInTheDocument()
  })

  test('shows empty state when no users match filters', async () => {
    renderUserManagement()

    await waitFor(() => {
      const searchInput = screen.getByPlaceholderText('Search users...')
      fireEvent.change(searchInput, { target: { value: 'nonexistent' } })
    })

    expect(screen.getByText('No users found matching your criteria')).toBeInTheDocument()
  })

  test('displays user count', async () => {
    renderUserManagement()

    await waitFor(() => {
      expect(screen.getByText('Total Users: 3')).toBeInTheDocument()
    })
  })

  test('closes modals when clicking close button', async () => {
    renderUserManagement()

    await waitFor(() => {
      const editButtons = screen.getAllByText('Edit')
      fireEvent.click(editButtons[0])
    })

    expect(screen.getByTestId('modal')).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('modal-close'))

    expect(screen.queryByTestId('modal')).not.toBeInTheDocument()
  })
})