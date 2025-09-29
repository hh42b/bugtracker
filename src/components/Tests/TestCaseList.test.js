import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import TestCaseList from './TestCaseList'
import { useAuth } from '../../contexts/AuthContext'

// Mock dependencies
jest.mock('../../contexts/AuthContext')
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  Link: ({ to, children }) => <a href={to}>{children}</a>
}))

jest.mock('../../config/supabase', () => {
  const mockSupabase = {
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        order: jest.fn(),
        eq: jest.fn(() => ({
          order: jest.fn()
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
      TEST_CASES: 'test_cases',
      PROJECTS: 'projects'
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

const mockTestCases = [
  {
    id: 'tc1',
    title: 'Test User Login',
    description: 'Verify that users can log in with valid credentials',
    priority: 'high',
    status: 'active',
    created_at: '2024-01-15T10:00:00Z',
    updated_at: '2024-01-16T11:00:00Z',
    project_id: 'proj1',
    created_by: 'user1',
    project: { 
      id: 'proj1', 
      name: 'Bug Tracker App' 
    },
    creator: { 
      id: 'user1', 
      full_name: 'John Doe',
      email: 'john@example.com' 
    }
  },
  {
    id: 'tc2',
    title: 'Test Bug Creation',
    description: 'Verify that bugs can be created successfully',
    priority: 'medium',
    status: 'draft',
    created_at: '2024-01-12T10:00:00Z',
    updated_at: '2024-01-14T11:00:00Z',
    project_id: 'proj1',
    created_by: 'user2',
    project: { 
      id: 'proj1', 
      name: 'Bug Tracker App' 
    },
    creator: { 
      id: 'user2', 
      full_name: 'Jane Smith',
      email: 'jane@example.com' 
    }
  },
  {
    id: 'tc3',
    title: 'Test Data Export',
    description: 'Verify that data can be exported correctly',
    priority: 'low',
    status: 'archived',
    created_at: '2024-01-10T10:00:00Z',
    updated_at: '2024-01-11T11:00:00Z',
    project_id: 'proj2',
    created_by: 'user1',
    project: { 
      id: 'proj2', 
      name: 'E-commerce Platform' 
    },
    creator: { 
      id: 'user1', 
      full_name: 'John Doe',
      email: 'john@example.com' 
    }
  }
]

const mockProjects = [
  { id: 'proj1', name: 'Bug Tracker App' },
  { id: 'proj2', name: 'E-commerce Platform' }
]

const mockCurrentUser = {
  id: 'user1',
  role: 'admin',
  email: 'current@example.com',
  full_name: 'Current User'
}

const renderTestCaseList = (authContextValue = {}) => {
  const defaultAuthContext = {
    userProfile: mockCurrentUser
  }

  useAuth.mockReturnValue({ ...defaultAuthContext, ...authContextValue })

  return render(
    <BrowserRouter>
      <TestCaseList />
    </BrowserRouter>
  )
}

describe('TestCaseList', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    
    // Setup default successful responses
    const mockTestCasesQuery = {
      order: jest.fn().mockResolvedValue({ data: mockTestCases, error: null })
    }
    const mockProjectsQuery = {
      order: jest.fn().mockResolvedValue({ data: mockProjects, error: null })
    }
    
    mockSupabase.from.mockImplementation((table) => {
      if (table === 'test_cases') {
        return {
          select: jest.fn(() => mockTestCasesQuery),
          delete: jest.fn(() => ({
            eq: jest.fn().mockResolvedValue({ error: null })
          }))
        }
      }
      if (table === 'projects') {
        return {
          select: jest.fn(() => mockProjectsQuery)
        }
      }
    })
  })

  test('renders loading spinner initially', () => {
    renderTestCaseList()
    expect(screen.getByTestId('loading-spinner')).toHaveTextContent('Loading test cases...')
  })

  test('displays test case list when loaded successfully', async () => {
    renderTestCaseList()

    await waitFor(() => {
      expect(screen.getByText('Test Cases')).toBeInTheDocument()
      expect(screen.getByText('Test User Login')).toBeInTheDocument()
      expect(screen.getByText('Test Bug Creation')).toBeInTheDocument()
      expect(screen.getByText('Test Data Export')).toBeInTheDocument()
    })
  })

  test('displays create test case button', async () => {
    renderTestCaseList()

    await waitFor(() => {
      expect(screen.getByText('Create Test Case')).toBeInTheDocument()
    })
  })

  test('displays test case information in table format', async () => {
    renderTestCaseList()

    await waitFor(() => {
      // Check table headers
      expect(screen.getByText('Title')).toBeInTheDocument()
      expect(screen.getByText('Project')).toBeInTheDocument()
      expect(screen.getByText('Priority')).toBeInTheDocument()
      expect(screen.getByText('Status')).toBeInTheDocument()
      expect(screen.getByText('Created By')).toBeInTheDocument()
      expect(screen.getByText('Actions')).toBeInTheDocument()
      
      // Check test case data
      expect(screen.getByText('Bug Tracker App')).toBeInTheDocument()
      expect(screen.getByText('E-commerce Platform')).toBeInTheDocument()
      expect(screen.getByText('John Doe')).toBeInTheDocument()
      expect(screen.getByText('Jane Smith')).toBeInTheDocument()
    })
  })

  test('displays priority badges with correct styling', async () => {
    renderTestCaseList()

    await waitFor(() => {
      const highPriority = screen.getByText('high')
      const mediumPriority = screen.getByText('medium')
      const lowPriority = screen.getByText('low')
      
      expect(highPriority).toHaveClass('badge-danger')
      expect(mediumPriority).toHaveClass('badge-warning')
      expect(lowPriority).toHaveClass('badge-info')
    })
  })

  test('displays status badges with correct styling', async () => {
    renderTestCaseList()

    await waitFor(() => {
      const activeStatus = screen.getByText('active')
      const draftStatus = screen.getByText('draft')
      const archivedStatus = screen.getByText('archived')
      
      expect(activeStatus).toHaveClass('badge-success')
      expect(draftStatus).toHaveClass('badge-warning')
      expect(archivedStatus).toHaveClass('badge-secondary')
    })
  })

  test('shows view, edit, and delete buttons for each test case', async () => {
    renderTestCaseList()

    await waitFor(() => {
      const viewButtons = screen.getAllByText('View')
      const editButtons = screen.getAllByText('Edit')
      const deleteButtons = screen.getAllByText('Delete')
      
      expect(viewButtons).toHaveLength(3)
      expect(editButtons).toHaveLength(3)
      expect(deleteButtons).toHaveLength(3)
    })
  })

  test('shows delete button only for test case creators and admins', async () => {
    renderTestCaseList({ userProfile: { id: 'user2', role: 'tracker' } })

    await waitFor(() => {
      const deleteButtons = screen.getAllByText('Delete')
      
      // user2 created one test case (tc2), should see 1 delete button
      expect(deleteButtons).toHaveLength(1)
    })
  })

  test('hides delete buttons for unauthorized users', async () => {
    renderTestCaseList({ userProfile: { id: 'other-user', role: 'tracker' } })

    await waitFor(() => {
      expect(screen.queryByText('Delete')).not.toBeInTheDocument()
    })
  })

  test('opens delete confirmation modal when delete button is clicked', async () => {
    renderTestCaseList()

    await waitFor(() => {
      const deleteButtons = screen.getAllByText('Delete')
      fireEvent.click(deleteButtons[0])
    })

    expect(screen.getByTestId('modal-title')).toHaveTextContent('Delete Test Case')
    expect(screen.getByText(/Are you sure you want to delete/)).toBeInTheDocument()
    expect(screen.getByText('Test User Login')).toBeInTheDocument()
  })

  test('deletes test case when confirmed', async () => {
    renderTestCaseList()

    await waitFor(() => {
      const deleteButtons = screen.getAllByText('Delete')
      fireEvent.click(deleteButtons[0])
    })

    fireEvent.click(screen.getByText('Delete Test Case'))

    await waitFor(() => {
      expect(mockSupabase.from).toHaveBeenCalledWith('test_cases')
      expect(screen.getByText('Test case deleted successfully!')).toBeInTheDocument()
    })
  })

  test('filters test cases by project', async () => {
    renderTestCaseList()

    await waitFor(() => {
      expect(screen.getByText('Test User Login')).toBeInTheDocument()
      expect(screen.getByText('Test Bug Creation')).toBeInTheDocument()
      expect(screen.getByText('Test Data Export')).toBeInTheDocument()
    })

    // Filter by Bug Tracker App project
    const projectFilter = screen.getByDisplayValue('all')
    fireEvent.change(projectFilter, { target: { value: 'proj1' } })

    expect(screen.getByText('Test User Login')).toBeInTheDocument()
    expect(screen.getByText('Test Bug Creation')).toBeInTheDocument()
    expect(screen.queryByText('Test Data Export')).not.toBeInTheDocument()
  })

  test('filters test cases by status', async () => {
    renderTestCaseList()

    await waitFor(() => {
      expect(screen.getByText('Test User Login')).toBeInTheDocument()
      expect(screen.getByText('Test Bug Creation')).toBeInTheDocument()
      expect(screen.getByText('Test Data Export')).toBeInTheDocument()
    })

    // Filter by active status
    const statusFilter = screen.getByDisplayValue('all')
    fireEvent.change(statusFilter, { target: { value: 'active' } })

    expect(screen.getByText('Test User Login')).toBeInTheDocument()
    expect(screen.queryByText('Test Bug Creation')).not.toBeInTheDocument()
    expect(screen.queryByText('Test Data Export')).not.toBeInTheDocument()
  })

  test('filters test cases by priority', async () => {
    renderTestCaseList()

    await waitFor(() => {
      expect(screen.getByText('Test User Login')).toBeInTheDocument()
      expect(screen.getByText('Test Bug Creation')).toBeInTheDocument()
      expect(screen.getByText('Test Data Export')).toBeInTheDocument()
    })

    // Filter by high priority
    const priorityFilter = screen.getByDisplayValue('all')
    fireEvent.change(priorityFilter, { target: { value: 'high' } })

    expect(screen.getByText('Test User Login')).toBeInTheDocument()
    expect(screen.queryByText('Test Bug Creation')).not.toBeInTheDocument()
    expect(screen.queryByText('Test Data Export')).not.toBeInTheDocument()
  })

  test('searches test cases by title', async () => {
    renderTestCaseList()

    await waitFor(() => {
      expect(screen.getByText('Test User Login')).toBeInTheDocument()
      expect(screen.getByText('Test Bug Creation')).toBeInTheDocument()
      expect(screen.getByText('Test Data Export')).toBeInTheDocument()
    })

    const searchInput = screen.getByPlaceholderText('Search test cases...')
    fireEvent.change(searchInput, { target: { value: 'User Login' } })

    expect(screen.getByText('Test User Login')).toBeInTheDocument()
    expect(screen.queryByText('Test Bug Creation')).not.toBeInTheDocument()
    expect(screen.queryByText('Test Data Export')).not.toBeInTheDocument()
  })

  test('shows empty state when no test cases match filters', async () => {
    renderTestCaseList()

    await waitFor(() => {
      const searchInput = screen.getByPlaceholderText('Search test cases...')
      fireEvent.change(searchInput, { target: { value: 'nonexistent' } })
    })

    expect(screen.getByText('No test cases found matching your criteria')).toBeInTheDocument()
    expect(screen.getByText('Create your first test case to get started')).toBeInTheDocument()
  })

  test('displays test case count', async () => {
    renderTestCaseList()

    await waitFor(() => {
      expect(screen.getByText('Total Test Cases: 3')).toBeInTheDocument()
    })
  })

  test('handles fetch test cases error gracefully', async () => {
    const mockErrorQuery = {
      order: jest.fn().mockResolvedValue({ 
        data: null, 
        error: { message: 'Failed to fetch test cases' } 
      })
    }
    
    mockSupabase.from.mockImplementation((table) => {
      if (table === 'test_cases') {
        return {
          select: jest.fn(() => mockErrorQuery)
        }
      }
      if (table === 'projects') {
        return {
          select: jest.fn(() => ({
            order: jest.fn().mockResolvedValue({ data: mockProjects, error: null })
          }))
        }
      }
    })

    const originalError = console.error
    console.error = jest.fn()

    renderTestCaseList()

    await waitFor(() => {
      expect(screen.getByText('Error loading test cases. Please try again.')).toBeInTheDocument()
      expect(screen.getByText('Retry')).toBeInTheDocument()
    })

    console.error = originalError
  })

  test('retries loading test cases when retry button is clicked', async () => {
    // First call fails
    const mockErrorQuery = {
      order: jest.fn().mockResolvedValue({ 
        data: null, 
        error: { message: 'Failed to fetch test cases' } 
      })
    }
    
    // Second call succeeds
    const mockSuccessQuery = {
      order: jest.fn().mockResolvedValue({ data: mockTestCases, error: null })
    }

    let callCount = 0
    mockSupabase.from.mockImplementation((table) => {
      if (table === 'test_cases') {
        return {
          select: jest.fn(() => {
            callCount++
            return callCount === 1 ? mockErrorQuery : mockSuccessQuery
          })
        }
      }
      if (table === 'projects') {
        return {
          select: jest.fn(() => ({
            order: jest.fn().mockResolvedValue({ data: mockProjects, error: null })
          }))
        }
      }
    })

    const originalError = console.error
    console.error = jest.fn()

    renderTestCaseList()

    await waitFor(() => {
      expect(screen.getByText('Retry')).toBeInTheDocument()
    })

    fireEvent.click(screen.getByText('Retry'))

    await waitFor(() => {
      expect(screen.getByText('Test Cases')).toBeInTheDocument()
      expect(screen.getByText('Test User Login')).toBeInTheDocument()
    })

    console.error = originalError
  })

  test('handles delete test case error gracefully', async () => {
    const mockErrorDelete = {
      delete: jest.fn(() => ({
        eq: jest.fn().mockResolvedValue({ error: { message: 'Delete failed' } })
      }))
    }
    
    mockSupabase.from.mockImplementation((table) => {
      if (table === 'test_cases') {
        return {
          select: jest.fn(() => ({
            order: jest.fn().mockResolvedValue({ data: mockTestCases, error: null })
          })),
          ...mockErrorDelete
        }
      }
      if (table === 'projects') {
        return {
          select: jest.fn(() => ({
            order: jest.fn().mockResolvedValue({ data: mockProjects, error: null })
          }))
        }
      }
    })

    const originalError = console.error
    console.error = jest.fn()

    renderTestCaseList()

    await waitFor(() => {
      const deleteButtons = screen.getAllByText('Delete')
      fireEvent.click(deleteButtons[0])
    })

    fireEvent.click(screen.getByText('Delete Test Case'))

    await waitFor(() => {
      expect(screen.getByText('Failed to delete test case')).toBeInTheDocument()
    })

    console.error = originalError
  })

  test('closes modals when clicking close button', async () => {
    renderTestCaseList()

    await waitFor(() => {
      const deleteButtons = screen.getAllByText('Delete')
      fireEvent.click(deleteButtons[0])
    })

    expect(screen.getByTestId('modal')).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('modal-close'))

    expect(screen.queryByTestId('modal')).not.toBeInTheDocument()
  })

  test('shows correct links for view and edit buttons', async () => {
    renderTestCaseList()

    await waitFor(() => {
      const viewLinks = screen.getAllByText('View')
      const editLinks = screen.getAllByText('Edit')
      
      expect(viewLinks[0].closest('a')).toHaveAttribute('href', '/test-cases/tc1')
      expect(editLinks[0].closest('a')).toHaveAttribute('href', '/test-cases/tc1/edit')
    })
  })

  test('formats creation dates correctly', async () => {
    renderTestCaseList()

    await waitFor(() => {
      expect(screen.getByText(/Jan 15, 2024/)).toBeInTheDocument()
      expect(screen.getByText(/Jan 12, 2024/)).toBeInTheDocument()
      expect(screen.getByText(/Jan 10, 2024/)).toBeInTheDocument()
    })
  })

  test('shows test case descriptions in expandable format', async () => {
    renderTestCaseList()

    await waitFor(() => {
      expect(screen.getByText('Verify that users can log in with valid credentials')).toBeInTheDocument()
      expect(screen.getByText('Verify that bugs can be created successfully')).toBeInTheDocument()
      expect(screen.getByText('Verify that data can be exported correctly')).toBeInTheDocument()
    })
  })
})