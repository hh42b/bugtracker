import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter } from 'react-router-dom'
import BugList from './BugList'
import { useAuth } from '../../contexts/AuthContext'
import { supabase, TABLES, BUG_STATUS, BUG_PRIORITY } from '../../config/supabase'

// Mock the AuthContext
jest.mock('../../contexts/AuthContext', () => ({
  useAuth: jest.fn()
}))

// Mock supabase config
jest.mock('../../config/supabase', () => ({
  supabase: {
    from: jest.fn()
  },
  TABLES: {
    BUGS: 'bugs',
    PROJECTS: 'projects',
    USERS: 'users'
  },
  BUG_STATUS: {
    OPEN: 'open',
    IN_PROGRESS: 'in_progress',
    RESOLVED: 'resolved',
    CLOSED: 'closed'
  },
  BUG_PRIORITY: {
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high',
    CRITICAL: 'critical'
  }
}))

// Mock react-router-dom
const mockSetSearchParams = jest.fn()
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  Link: ({ children, to, ...props }) => (
    <a href={to} {...props}>{children}</a>
  ),
  useSearchParams: () => [new URLSearchParams(), mockSetSearchParams]
}))

// Mock common components
jest.mock('../Common/LoadingSpinner', () => {
  return function MockLoadingSpinner({ message }) {
    return <div data-testid="loading-spinner">{message}</div>
  }
})

jest.mock('../Common/StatusBadge', () => {
  return function MockStatusBadge({ status, type }) {
    return <span data-testid={`status-badge-${type}`}>{status}</span>
  }
})

jest.mock('../Common/Modal', () => {
  return function MockModal({ isOpen, onClose, title, children }) {
    if (!isOpen) return null
    return (
      <div data-testid="modal" role="dialog">
        <h2>{title}</h2>
        <button onClick={onClose} data-testid="modal-close">Close</button>
        {children}
      </div>
    )
  }
})

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  Bug: () => <div data-testid="bug-icon" />,
  Plus: () => <div data-testid="plus-icon" />,
  Search: () => <div data-testid="search-icon" />,
  Filter: () => <div data-testid="filter-icon" />,
  Calendar: () => <div data-testid="calendar-icon" />,
  User: () => <div data-testid="user-icon" />,
  AlertTriangle: () => <div data-testid="alert-triangle-icon" />,
  Eye: () => <div data-testid="eye-icon" />,
  Edit: () => <div data-testid="edit-icon" />,
  Trash2: () => <div data-testid="trash-icon" />
}))

// Mock date-fns
jest.mock('date-fns', () => ({
  format: jest.fn((date, formatString) => {
    return '2024-01-15' // Mock date format
  })
}))

// Test wrapper component
const TestWrapper = ({ children }) => (
  <BrowserRouter>
    {children}
  </BrowserRouter>
)

describe('BugList Component', () => {
  const mockUserProfile = { id: 'user-1', full_name: 'John Doe', role: 'developer' }
  const mockIsAdmin = jest.fn()
  
  const mockUsers = [
    { id: 'user-1', full_name: 'John Doe' },
    { id: 'user-2', full_name: 'Jane Smith' }
  ]
  
  const mockProjects = [
    { id: 'project-1', name: 'Project Alpha' },
    { id: 'project-2', name: 'Project Beta' }
  ]
  
  const mockBugs = [
    {
      id: 'bug-1',
      title: 'Test Bug 1',
      description: 'Description of test bug 1',
      status: 'open',
      priority: 'high',
      created_at: '2024-01-15T10:00:00Z',
      reporter: { id: 'user-1', full_name: 'John Doe' },
      assignee: { id: 'user-2', full_name: 'Jane Smith' },
      project: { id: 'project-1', name: 'Project Alpha' }
    },
    {
      id: 'bug-2',
      title: 'Test Bug 2',
      description: 'Description of test bug 2',
      status: 'in_progress',
      priority: 'medium',
      created_at: '2024-01-14T10:00:00Z',
      reporter: { id: 'user-2', full_name: 'Jane Smith' },
      assignee: null,
      project: { id: 'project-2', name: 'Project Beta' }
    }
  ]

  const mockSupabaseChain = {
    select: jest.fn().mockReturnThis(),
    order: jest.fn().mockReturnThis(),
    or: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    is: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis()
  }

  beforeEach(() => {
    jest.clearAllMocks()
    useAuth.mockReturnValue({
      userProfile: mockUserProfile,
      isAdmin: mockIsAdmin
    })
    
    supabase.from.mockReturnValue(mockSupabaseChain)
    mockIsAdmin.mockReturnValue(false)
  })

  describe('Initial Render and Data Fetching', () => {
    test('shows loading spinner initially', () => {
      mockSupabaseChain.select.mockImplementation(() => new Promise(() => {})) // Never resolves

      render(
        <TestWrapper>
          <BugList />
        </TestWrapper>
      )

      expect(screen.getByTestId('loading-spinner')).toBeInTheDocument()
      expect(screen.getByText('Loading bugs...')).toBeInTheDocument()
    })

    test('fetches users, projects, and bugs on mount', async () => {
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockUsers, error: null })
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockBugs, error: null })

      render(
        <TestWrapper>
          <BugList />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(supabase.from).toHaveBeenCalledWith(TABLES.USERS)
        expect(supabase.from).toHaveBeenCalledWith(TABLES.PROJECTS)
        expect(supabase.from).toHaveBeenCalledWith(TABLES.BUGS)
      })
    })

    test('renders bug list header with count', async () => {
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockUsers, error: null })
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockBugs, error: null })

      render(
        <TestWrapper>
          <BugList />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByText('Bug Reports')).toBeInTheDocument()
        expect(screen.getByText('2 bugs found')).toBeInTheDocument()
        expect(screen.getByText('New Bug Report')).toBeInTheDocument()
      })
    })

    test('renders filters section', async () => {
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockUsers, error: null })
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockBugs, error: null })

      render(
        <TestWrapper>
          <BugList />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByText('Filters')).toBeInTheDocument()
        expect(screen.getByLabelText('Search')).toBeInTheDocument()
        expect(screen.getByLabelText('Status')).toBeInTheDocument()
        expect(screen.getByLabelText('Priority')).toBeInTheDocument()
        expect(screen.getByLabelText('Assignee')).toBeInTheDocument()
        expect(screen.getByLabelText('Reporter')).toBeInTheDocument()
      })
    })
  })

  describe('Bug List Display', () => {
    test('renders bug table with all columns', async () => {
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockUsers, error: null })
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockBugs, error: null })

      render(
        <TestWrapper>
          <BugList />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByText('Title')).toBeInTheDocument()
        expect(screen.getByText('Status')).toBeInTheDocument()
        expect(screen.getByText('Priority')).toBeInTheDocument()
        expect(screen.getByText('Project')).toBeInTheDocument()
        expect(screen.getByText('Reporter')).toBeInTheDocument()
        expect(screen.getByText('Assignee')).toBeInTheDocument()
        expect(screen.getByText('Created')).toBeInTheDocument()
        expect(screen.getByText('Actions')).toBeInTheDocument()
      })
    })

    test('renders bug data correctly', async () => {
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockUsers, error: null })
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockBugs, error: null })

      render(
        <TestWrapper>
          <BugList />
        </TestWrapper>
      )

      await waitFor(() => {
        // Check bug titles
        expect(screen.getByText('Test Bug 1')).toBeInTheDocument()
        expect(screen.getByText('Test Bug 2')).toBeInTheDocument()
        
        // Check projects
        expect(screen.getByText('Project Alpha')).toBeInTheDocument()
        expect(screen.getByText('Project Beta')).toBeInTheDocument()
        
        // Check reporters
        expect(screen.getByText('John Doe')).toBeInTheDocument()
        expect(screen.getByText('Jane Smith')).toBeInTheDocument()
        
        // Check unassigned
        expect(screen.getByText('Unassigned')).toBeInTheDocument()
      })
    })

    test('shows delete button only for admin users', async () => {
      mockIsAdmin.mockReturnValue(true)
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockUsers, error: null })
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockBugs, error: null })

      render(
        <TestWrapper>
          <BugList />
        </TestWrapper>
      )

      await waitFor(() => {
        const deleteButtons = screen.getAllByTestId('trash-icon')
        expect(deleteButtons).toHaveLength(2) // One for each bug
      })
    })

    test('hides delete button for non-admin users', async () => {
      mockIsAdmin.mockReturnValue(false)
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockUsers, error: null })
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockBugs, error: null })

      render(
        <TestWrapper>
          <BugList />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.queryByTestId('trash-icon')).not.toBeInTheDocument()
      })
    })

    test('shows empty state when no bugs found', async () => {
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockUsers, error: null })
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: [], error: null })

      render(
        <TestWrapper>
          <BugList />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByText('No bugs found')).toBeInTheDocument()
        expect(screen.getByText('No bugs have been reported yet.')).toBeInTheDocument()
        expect(screen.getByText('Report First Bug')).toBeInTheDocument()
      })
    })

    test('shows filtered empty state when filters applied', async () => {
      // Start with bugs, then filter to empty
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockUsers, error: null })
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockBugs, error: null })
        .mockResolvedValueOnce({ data: [], error: null })

      render(
        <TestWrapper>
          <BugList />
        </TestWrapper>
      )

      // Wait for initial render
      await waitFor(() => {
        expect(screen.getByText('Test Bug 1')).toBeInTheDocument()
      })

      // Apply filter
      const statusFilter = screen.getByLabelText('Status')
      await userEvent.selectOptions(statusFilter, 'resolved')

      await waitFor(() => {
        expect(screen.getByText('No bugs found')).toBeInTheDocument()
        expect(screen.getByText('Try adjusting your filters or search terms.')).toBeInTheDocument()
      })
    })
  })

  describe('Filtering', () => {
    test('handles search filter', async () => {
      const user = userEvent.setup()
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockUsers, error: null })
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockBugs, error: null })
        .mockResolvedValueOnce({ data: [mockBugs[0]], error: null })

      render(
        <TestWrapper>
          <BugList />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByLabelText('Search')).toBeInTheDocument()
      })

      const searchInput = screen.getByLabelText('Search')
      await user.type(searchInput, 'Test Bug 1')

      await waitFor(() => {
        expect(mockSupabaseChain.or).toHaveBeenCalledWith('title.ilike.%Test Bug 1%,description.ilike.%Test Bug 1%')
      })
    })

    test('handles status filter', async () => {
      const user = userEvent.setup()
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockUsers, error: null })
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockBugs, error: null })
        .mockResolvedValueOnce({ data: [mockBugs[0]], error: null })

      render(
        <TestWrapper>
          <BugList />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByLabelText('Status')).toBeInTheDocument()
      })

      const statusSelect = screen.getByLabelText('Status')
      await user.selectOptions(statusSelect, 'open')

      await waitFor(() => {
        expect(mockSupabaseChain.eq).toHaveBeenCalledWith('status', 'open')
      })
    })

    test('handles priority filter', async () => {
      const user = userEvent.setup()
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockUsers, error: null })
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockBugs, error: null })
        .mockResolvedValueOnce({ data: [mockBugs[0]], error: null })

      render(
        <TestWrapper>
          <BugList />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByLabelText('Priority')).toBeInTheDocument()
      })

      const prioritySelect = screen.getByLabelText('Priority')
      await user.selectOptions(prioritySelect, 'high')

      await waitFor(() => {
        expect(mockSupabaseChain.eq).toHaveBeenCalledWith('priority', 'high')
      })
    })

    test('handles assignee filter - assigned to me', async () => {
      const user = userEvent.setup()
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockUsers, error: null })
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockBugs, error: null })
        .mockResolvedValueOnce({ data: [mockBugs[0]], error: null })

      render(
        <TestWrapper>
          <BugList />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByLabelText('Assignee')).toBeInTheDocument()
      })

      const assigneeSelect = screen.getByLabelText('Assignee')
      await user.selectOptions(assigneeSelect, 'me')

      await waitFor(() => {
        expect(mockSupabaseChain.eq).toHaveBeenCalledWith('assignee_id', 'user-1')
      })
    })

    test('handles assignee filter - unassigned', async () => {
      const user = userEvent.setup()
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockUsers, error: null })
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockBugs, error: null })
        .mockResolvedValueOnce({ data: [mockBugs[1]], error: null })

      render(
        <TestWrapper>
          <BugList />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByLabelText('Assignee')).toBeInTheDocument()
      })

      const assigneeSelect = screen.getByLabelText('Assignee')
      await user.selectOptions(assigneeSelect, 'unassigned')

      await waitFor(() => {
        expect(mockSupabaseChain.is).toHaveBeenCalledWith('assignee_id', null)
      })
    })

    test('handles reporter filter - reported by me', async () => {
      const user = userEvent.setup()
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockUsers, error: null })
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockBugs, error: null })
        .mockResolvedValueOnce({ data: [mockBugs[0]], error: null })

      render(
        <TestWrapper>
          <BugList />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByLabelText('Reporter')).toBeInTheDocument()
      })

      const reporterSelect = screen.getByLabelText('Reporter')
      await user.selectOptions(reporterSelect, 'me')

      await waitFor(() => {
        expect(mockSupabaseChain.eq).toHaveBeenCalledWith('reporter_id', 'user-1')
      })
    })

    test('clears all filters', async () => {
      const user = userEvent.setup()
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockUsers, error: null })
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockBugs, error: null })
        .mockResolvedValueOnce({ data: mockBugs, error: null })

      render(
        <TestWrapper>
          <BugList />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByText('Clear Filters')).toBeInTheDocument()
      })

      // Apply some filters first
      const searchInput = screen.getByLabelText('Search')
      const statusSelect = screen.getByLabelText('Status')
      
      await user.type(searchInput, 'test')
      await user.selectOptions(statusSelect, 'open')

      // Clear filters
      const clearButton = screen.getByText('Clear Filters')
      await user.click(clearButton)

      expect(searchInput.value).toBe('')
      expect(statusSelect.value).toBe('')
    })
  })

  describe('Delete Functionality', () => {
    test('shows delete modal when delete button clicked', async () => {
      const user = userEvent.setup()
      mockIsAdmin.mockReturnValue(true)
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockUsers, error: null })
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockBugs, error: null })

      render(
        <TestWrapper>
          <BugList />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getAllByTestId('trash-icon')).toHaveLength(2)
      })

      const deleteButtons = screen.getAllByTestId('trash-icon')
      await user.click(deleteButtons[0])

      expect(screen.getByTestId('modal')).toBeInTheDocument()
      expect(screen.getByText('Delete Bug Report')).toBeInTheDocument()
      expect(screen.getByText(/Are you sure you want to delete the bug report "Test Bug 1"/)).toBeInTheDocument()
    })

    test('closes delete modal on cancel', async () => {
      const user = userEvent.setup()
      mockIsAdmin.mockReturnValue(true)
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockUsers, error: null })
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockBugs, error: null })

      render(
        <TestWrapper>
          <BugList />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getAllByTestId('trash-icon')).toHaveLength(2)
      })

      const deleteButtons = screen.getAllByTestId('trash-icon')
      await user.click(deleteButtons[0])

      expect(screen.getByTestId('modal')).toBeInTheDocument()

      const cancelButton = screen.getByText('Cancel')
      await user.click(cancelButton)

      expect(screen.queryByTestId('modal')).not.toBeInTheDocument()
    })

    test('deletes bug successfully', async () => {
      const user = userEvent.setup()
      mockIsAdmin.mockReturnValue(true)
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockUsers, error: null })
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockBugs, error: null })
        .mockResolvedValueOnce({ data: mockBugs, error: null }) // Refresh after delete

      mockSupabaseChain.delete.mockResolvedValueOnce({ 
        data: [{ id: 'bug-1' }], 
        error: null 
      })

      render(
        <TestWrapper>
          <BugList />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getAllByTestId('trash-icon')).toHaveLength(2)
      })

      const deleteButtons = screen.getAllByTestId('trash-icon')
      await user.click(deleteButtons[0])

      const confirmButton = screen.getByText('Delete')
      await user.click(confirmButton)

      await waitFor(() => {
        expect(mockSupabaseChain.delete).toHaveBeenCalled()
        expect(mockSupabaseChain.eq).toHaveBeenCalledWith('id', 'bug-1')
        expect(screen.getByText('Bug deleted successfully')).toBeInTheDocument()
      })
    })

    test('handles delete error', async () => {
      const user = userEvent.setup()
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      mockIsAdmin.mockReturnValue(true)
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockUsers, error: null })
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockBugs, error: null })

      mockSupabaseChain.delete.mockRejectedValueOnce(new Error('Delete failed'))

      render(
        <TestWrapper>
          <BugList />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getAllByTestId('trash-icon')).toHaveLength(2)
      })

      const deleteButtons = screen.getAllByTestId('trash-icon')
      await user.click(deleteButtons[0])

      const confirmButton = screen.getByText('Delete')
      await user.click(confirmButton)

      await waitFor(() => {
        expect(screen.getByText('Failed to delete bug: Delete failed')).toBeInTheDocument()
      })

      consoleSpy.mockRestore()
    })
  })

  describe('Error Handling', () => {
    test('handles fetch error gracefully', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockUsers, error: null })
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockRejectedValueOnce(new Error('Network error'))

      render(
        <TestWrapper>
          <BugList />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByText('Failed to load bugs. Please check your connection or permissions.')).toBeInTheDocument()
      })

      consoleSpy.mockRestore()
    })

    test('handles timeout error', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockUsers, error: null })
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        
      // Mock a timeout scenario
      mockSupabaseChain.order.mockImplementation(() => new Promise((resolve, reject) => {
        setTimeout(() => reject(new Error('Request timeout after 10 seconds')), 50)
      }))

      render(
        <TestWrapper>
          <BugList />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByText('Failed to load bugs. Please check your connection or permissions.')).toBeInTheDocument()
      }, { timeout: 2000 })

      consoleSpy.mockRestore()
    })
  })

  describe('Links and Navigation', () => {
    test('renders correct links', async () => {
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockUsers, error: null })
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockBugs, error: null })

      render(
        <TestWrapper>
          <BugList />
        </TestWrapper>
      )

      await waitFor(() => {
        // New bug report link
        expect(screen.getByText('New Bug Report').closest('a')).toHaveAttribute('href', '/bugs/new')
        
        // Bug title links
        expect(screen.getByText('Test Bug 1').closest('a')).toHaveAttribute('href', '/bugs/bug-1')
        expect(screen.getByText('Test Bug 2').closest('a')).toHaveAttribute('href', '/bugs/bug-2')
        
        // Action links
        const viewLinks = screen.getAllByTestId('eye-icon')
        expect(viewLinks[0].closest('a')).toHaveAttribute('href', '/bugs/bug-1')
        
        const editLinks = screen.getAllByTestId('edit-icon')
        expect(editLinks[0].closest('a')).toHaveAttribute('href', '/bugs/bug-1/edit')
      })
    })
  })
})