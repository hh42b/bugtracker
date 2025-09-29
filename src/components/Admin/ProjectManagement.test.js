import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import ProjectManagement from './ProjectManagement'
import { useAuth } from '../../contexts/AuthContext'

// Mock dependencies
jest.mock('../../contexts/AuthContext')

jest.mock('../../config/supabase', () => {
  const mockSupabase = {
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        order: jest.fn()
      })),
      insert: jest.fn(() => ({
        select: jest.fn()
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
      PROJECTS: 'projects',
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

const mockProjects = [
  {
    id: 'proj1',
    name: 'Bug Tracker App',
    description: 'A comprehensive bug tracking application',
    status: 'active',
    created_at: '2024-01-10T10:00:00Z',
    updated_at: '2024-01-15T11:00:00Z',
    project_manager: {
      id: 'manager1',
      full_name: 'John Manager',
      email: 'manager@example.com'
    }
  },
  {
    id: 'proj2',
    name: 'E-commerce Platform',
    description: 'Online shopping platform development',
    status: 'archived',
    created_at: '2024-01-05T10:00:00Z',
    updated_at: '2024-01-20T11:00:00Z',
    project_manager: {
      id: 'manager2',
      full_name: 'Jane Manager',
      email: 'jane@example.com'
    }
  }
]

const mockUsers = [
  { id: 'manager1', full_name: 'John Manager', email: 'manager@example.com', role: 'manager' },
  { id: 'manager2', full_name: 'Jane Manager', email: 'jane@example.com', role: 'manager' },
  { id: 'admin1', full_name: 'Admin User', email: 'admin@example.com', role: 'admin' }
]

const mockCurrentUser = {
  id: 'admin-user',
  role: 'admin',
  email: 'current@example.com',
  full_name: 'Current Admin'
}

const renderProjectManagement = (authContextValue = {}) => {
  const defaultAuthContext = {
    userProfile: mockCurrentUser
  }

  useAuth.mockReturnValue({ ...defaultAuthContext, ...authContextValue })

  return render(<ProjectManagement />)
}

// Get the mock from the module
const { supabase: mockSupabase } = require('../../config/supabase')

describe('ProjectManagement', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    
    // Setup default successful responses
    const mockProjectsQuery = {
      order: jest.fn().mockResolvedValue({ data: mockProjects, error: null })
    }
    const mockUsersQuery = {
      order: jest.fn().mockResolvedValue({ data: mockUsers, error: null })
    }
    
    mockSupabase.from.mockImplementation((table) => {
      if (table === 'projects') {
        return {
          select: jest.fn(() => mockProjectsQuery),
          insert: jest.fn(() => ({
            select: jest.fn().mockResolvedValue({ 
              data: [{ ...mockProjects[0], id: 'new-proj' }], 
              error: null 
            })
          })),
          update: jest.fn(() => ({
            eq: jest.fn(() => ({
              select: jest.fn().mockResolvedValue({ 
                data: [{ ...mockProjects[0], name: 'Updated Project' }], 
                error: null 
              })
            }))
          })),
          delete: jest.fn(() => ({
            eq: jest.fn().mockResolvedValue({ error: null })
          }))
        }
      }
      if (table === 'users') {
        return {
          select: jest.fn(() => mockUsersQuery)
        }
      }
    })
  })

  test('renders loading spinner initially', () => {
    renderProjectManagement()
    expect(screen.getByTestId('loading-spinner')).toHaveTextContent('Loading projects...')
  })

  test('displays project list when loaded successfully', async () => {
    renderProjectManagement()

    await waitFor(() => {
      expect(screen.getByText('Project Management')).toBeInTheDocument()
      expect(screen.getByText('Bug Tracker App')).toBeInTheDocument()
      expect(screen.getByText('E-commerce Platform')).toBeInTheDocument()
    })
  })

  test('displays create project button', async () => {
    renderProjectManagement()

    await waitFor(() => {
      expect(screen.getByText('Create New Project')).toBeInTheDocument()
    })
  })

  test('displays project information in cards', async () => {
    renderProjectManagement()

    await waitFor(() => {
      // Check project descriptions
      expect(screen.getByText('A comprehensive bug tracking application')).toBeInTheDocument()
      expect(screen.getByText('Online shopping platform development')).toBeInTheDocument()
      
      // Check project managers
      expect(screen.getByText('John Manager')).toBeInTheDocument()
      expect(screen.getByText('Jane Manager')).toBeInTheDocument()
      
      // Check status badges
      expect(screen.getByText('active')).toBeInTheDocument()
      expect(screen.getByText('archived')).toBeInTheDocument()
    })
  })

  test('shows edit and delete buttons for each project', async () => {
    renderProjectManagement()

    await waitFor(() => {
      const editButtons = screen.getAllByText('Edit')
      const deleteButtons = screen.getAllByText('Delete')
      
      expect(editButtons).toHaveLength(2)
      expect(deleteButtons).toHaveLength(2)
    })
  })

  test('opens create project modal when create button is clicked', async () => {
    renderProjectManagement()

    await waitFor(() => {
      fireEvent.click(screen.getByText('Create New Project'))
    })

    expect(screen.getByTestId('modal-title')).toHaveTextContent('Create New Project')
    expect(screen.getByPlaceholderText('Enter project name')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Enter project description')).toBeInTheDocument()
  })

  test('opens edit project modal when edit button is clicked', async () => {
    renderProjectManagement()

    await waitFor(() => {
      const editButtons = screen.getAllByText('Edit')
      fireEvent.click(editButtons[0])
    })

    expect(screen.getByTestId('modal-title')).toHaveTextContent('Edit Project')
    expect(screen.getByDisplayValue('Bug Tracker App')).toBeInTheDocument()
    expect(screen.getByDisplayValue('A comprehensive bug tracking application')).toBeInTheDocument()
  })

  test('creates new project successfully', async () => {
    renderProjectManagement()

    await waitFor(() => {
      fireEvent.click(screen.getByText('Create New Project'))
    })

    // Fill form
    fireEvent.change(screen.getByPlaceholderText('Enter project name'), {
      target: { value: 'New Test Project' }
    })
    fireEvent.change(screen.getByPlaceholderText('Enter project description'), {
      target: { value: 'A test project description' }
    })
    
    // Select project manager
    fireEvent.change(screen.getByDisplayValue(''), {
      target: { value: 'manager1' }
    })

    fireEvent.click(screen.getByText('Create Project'))

    await waitFor(() => {
      expect(mockSupabase.from).toHaveBeenCalledWith('projects')
      expect(screen.getByText('Project created successfully!')).toBeInTheDocument()
    })
  })

  test('validates required fields when creating project', async () => {
    renderProjectManagement()

    await waitFor(() => {
      fireEvent.click(screen.getByText('Create New Project'))
    })

    // Try to create without filling required fields
    fireEvent.click(screen.getByText('Create Project'))

    expect(screen.getByText('Project name is required')).toBeInTheDocument()
    expect(screen.getByText('Project description is required')).toBeInTheDocument()
    expect(screen.getByText('Project manager is required')).toBeInTheDocument()
  })

  test('updates existing project successfully', async () => {
    renderProjectManagement()

    await waitFor(() => {
      const editButtons = screen.getAllByText('Edit')
      fireEvent.click(editButtons[0])
    })

    // Modify project name
    fireEvent.change(screen.getByDisplayValue('Bug Tracker App'), {
      target: { value: 'Updated Bug Tracker' }
    })

    fireEvent.click(screen.getByText('Save Changes'))

    await waitFor(() => {
      expect(mockSupabase.from).toHaveBeenCalledWith('projects')
      expect(screen.getByText('Project updated successfully!')).toBeInTheDocument()
    })
  })

  test('opens delete confirmation modal when delete button is clicked', async () => {
    renderProjectManagement()

    await waitFor(() => {
      const deleteButtons = screen.getAllByText('Delete')
      fireEvent.click(deleteButtons[0])
    })

    expect(screen.getByTestId('modal-title')).toHaveTextContent('Delete Project')
    expect(screen.getByText(/Are you sure you want to delete/)).toBeInTheDocument()
    expect(screen.getByText('Bug Tracker App')).toBeInTheDocument()
  })

  test('deletes project when confirmed', async () => {
    renderProjectManagement()

    await waitFor(() => {
      const deleteButtons = screen.getAllByText('Delete')
      fireEvent.click(deleteButtons[0])
    })

    fireEvent.click(screen.getByText('Delete Project'))

    await waitFor(() => {
      expect(mockSupabase.from).toHaveBeenCalledWith('projects')
      expect(screen.getByText('Project deleted successfully!')).toBeInTheDocument()
    })
  })

  test('filters projects by status', async () => {
    renderProjectManagement()

    await waitFor(() => {
      expect(screen.getByText('Bug Tracker App')).toBeInTheDocument()
      expect(screen.getByText('E-commerce Platform')).toBeInTheDocument()
    })

    // Filter by active status
    const statusFilter = screen.getByDisplayValue('all')
    fireEvent.change(statusFilter, { target: { value: 'active' } })

    expect(screen.getByText('Bug Tracker App')).toBeInTheDocument()
    expect(screen.queryByText('E-commerce Platform')).not.toBeInTheDocument()
  })

  test('searches projects by name', async () => {
    renderProjectManagement()

    await waitFor(() => {
      expect(screen.getByText('Bug Tracker App')).toBeInTheDocument()
      expect(screen.getByText('E-commerce Platform')).toBeInTheDocument()
    })

    const searchInput = screen.getByPlaceholderText('Search projects...')
    fireEvent.change(searchInput, { target: { value: 'Bug Tracker' } })

    expect(screen.getByText('Bug Tracker App')).toBeInTheDocument()
    expect(screen.queryByText('E-commerce Platform')).not.toBeInTheDocument()
  })

  test('shows empty state when no projects match filters', async () => {
    renderProjectManagement()

    await waitFor(() => {
      const searchInput = screen.getByPlaceholderText('Search projects...')
      fireEvent.change(searchInput, { target: { value: 'nonexistent' } })
    })

    expect(screen.getByText('No projects found matching your criteria')).toBeInTheDocument()
  })

  test('displays project count', async () => {
    renderProjectManagement()

    await waitFor(() => {
      expect(screen.getByText('Total Projects: 2')).toBeInTheDocument()
    })
  })

  test('handles fetch projects error gracefully', async () => {
    const mockErrorQuery = {
      order: jest.fn().mockResolvedValue({ 
        data: null, 
        error: { message: 'Failed to fetch projects' } 
      })
    }
    
    mockSupabase.from.mockImplementation((table) => {
      if (table === 'projects') {
        return {
          select: jest.fn(() => mockErrorQuery)
        }
      }
      if (table === 'users') {
        return {
          select: jest.fn(() => ({
            order: jest.fn().mockResolvedValue({ data: mockUsers, error: null })
          }))
        }
      }
    })

    const originalError = console.error
    console.error = jest.fn()

    renderProjectManagement()

    await waitFor(() => {
      expect(screen.getByText('Error loading projects. Please try again.')).toBeInTheDocument()
      expect(screen.getByText('Retry')).toBeInTheDocument()
    })

    console.error = originalError
  })

  test('handles create project error gracefully', async () => {
    const mockErrorInsert = {
      insert: jest.fn(() => ({
        select: jest.fn().mockResolvedValue({ 
          data: null, 
          error: { message: 'Insert failed' } 
        })
      }))
    }
    
    mockSupabase.from.mockImplementation((table) => {
      if (table === 'projects') {
        return {
          select: jest.fn(() => ({
            order: jest.fn().mockResolvedValue({ data: mockProjects, error: null })
          })),
          ...mockErrorInsert
        }
      }
      if (table === 'users') {
        return {
          select: jest.fn(() => ({
            order: jest.fn().mockResolvedValue({ data: mockUsers, error: null })
          }))
        }
      }
    })

    const originalError = console.error
    console.error = jest.fn()

    renderProjectManagement()

    await waitFor(() => {
      fireEvent.click(screen.getByText('Create New Project'))
    })

    // Fill form
    fireEvent.change(screen.getByPlaceholderText('Enter project name'), {
      target: { value: 'New Project' }
    })
    fireEvent.change(screen.getByPlaceholderText('Enter project description'), {
      target: { value: 'Description' }
    })
    fireEvent.change(screen.getByDisplayValue(''), {
      target: { value: 'manager1' }
    })

    fireEvent.click(screen.getByText('Create Project'))

    await waitFor(() => {
      expect(screen.getByText('Failed to create project')).toBeInTheDocument()
    })

    console.error = originalError
  })

  test('loads available managers for project assignment', async () => {
    renderProjectManagement()

    await waitFor(() => {
      fireEvent.click(screen.getByText('Create New Project'))
    })

    const managerSelect = screen.getByDisplayValue('')
    expect(managerSelect).toBeInTheDocument()
    
    // Should have options for managers and admins
    const options = screen.getAllByRole('option')
    expect(options.length).toBeGreaterThan(1) // Default empty option + manager options
  })

  test('shows project status with appropriate styling', async () => {
    renderProjectManagement()

    await waitFor(() => {
      const activeBadge = screen.getByText('active')
      const archivedBadge = screen.getByText('archived')
      
      expect(activeBadge).toHaveClass('badge-success')
      expect(archivedBadge).toHaveClass('badge-secondary')
    })
  })

  test('closes modals when clicking close button', async () => {
    renderProjectManagement()

    await waitFor(() => {
      fireEvent.click(screen.getByText('Create New Project'))
    })

    expect(screen.getByTestId('modal')).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('modal-close'))

    expect(screen.queryByTestId('modal')).not.toBeInTheDocument()
  })

  test('resets form when creating new project after editing', async () => {
    renderProjectManagement()

    await waitFor(() => {
      // First edit a project
      const editButtons = screen.getAllByText('Edit')
      fireEvent.click(editButtons[0])
    })

    fireEvent.click(screen.getByTestId('modal-close'))

    // Then create a new project
    fireEvent.click(screen.getByText('Create New Project'))

    // Form should be empty
    expect(screen.getByPlaceholderText('Enter project name')).toHaveValue('')
    expect(screen.getByPlaceholderText('Enter project description')).toHaveValue('')
  })
})