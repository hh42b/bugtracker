import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter } from 'react-router-dom'
import CreateBug from './CreateBug'
import { useAuth } from '../../contexts/AuthContext'
import { supabase, TABLES, BUG_PRIORITY, BUG_SEVERITY } from '../../config/supabase'
import { sendBugToFreely } from '../../utils/freelyIntegration'

// Mock the AuthContext
jest.mock('../../contexts/AuthContext', () => ({
  useAuth: jest.fn()
}))

// Mock Freely Integration
jest.mock('../../utils/freelyIntegration', () => ({
  sendBugToFreely: jest.fn()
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
  BUG_PRIORITY: {
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high',
    CRITICAL: 'critical'
  },
  BUG_SEVERITY: {
    MINOR: 'minor',
    MAJOR: 'major',
    CRITICAL: 'critical',
    BLOCKER: 'blocker'
  }
}))

// Mock react-router-dom
const mockNavigate = jest.fn()
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate
}))

// Mock LoadingSpinner
jest.mock('../Common/LoadingSpinner', () => {
  return function MockLoadingSpinner({ message }) {
    return <div data-testid="loading-spinner">{message}</div>
  }
})

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  Bug: () => <div data-testid="bug-icon" />,
  Save: () => <div data-testid="save-icon" />,
  ArrowLeft: () => <div data-testid="arrow-left-icon" />,
  AlertTriangle: () => <div data-testid="alert-triangle-icon" />,
  User: () => <div data-testid="user-icon" />,
  Folder: () => <div data-testid="folder-icon" />
}))

// Mock global fetch
global.fetch = jest.fn()

// Test wrapper component
const TestWrapper = ({ children }) => (
  <BrowserRouter>
    {children}
  </BrowserRouter>
)

describe('CreateBug Component', () => {
  const mockUserProfile = { id: 'user-1', full_name: 'John Doe', role: 'developer' }
  const mockProjects = [
    { id: 'project-1', name: 'Project Alpha' },
    { id: 'project-2', name: 'Project Beta' }
  ]
  const mockUsers = [
    { id: 'user-1', full_name: 'John Doe', role: 'developer' },
    { id: 'user-2', full_name: 'Jane Smith', role: 'tester' }
  ]

  const mockSupabaseChain = {
    select: jest.fn().mockReturnThis(),
    order: jest.fn().mockReturnThis(),
    insert: jest.fn().mockReturnThis(),
    single: jest.fn().mockReturnThis()
  }

  beforeEach(() => {
    jest.clearAllMocks()
    useAuth.mockReturnValue({
      userProfile: mockUserProfile
    })
    
    supabase.from.mockReturnValue(mockSupabaseChain)
    global.fetch.mockClear()
    sendBugToFreely.mockResolvedValue({ success: true, bug_report_id: 'default-id' })
  })

  describe('Initial Render and Data Fetching', () => {
    test('renders create bug form with all sections', async () => {
      mockSupabaseChain.select.mockResolvedValueOnce({ data: mockProjects, error: null })
      mockSupabaseChain.select.mockResolvedValueOnce({ data: mockUsers, error: null })

      render(
        <TestWrapper>
          <CreateBug />
        </TestWrapper>
      )

      // Header elements
      expect(screen.getByText('Report New Bug')).toBeInTheDocument()
      expect(screen.getByText('Provide detailed information to help track and resolve the issue.')).toBeInTheDocument()
      
      // Form sections
      expect(screen.getByText('Basic Information')).toBeInTheDocument()
      expect(screen.getByText('Detailed Information')).toBeInTheDocument()
      
      // Form fields
      expect(screen.getByLabelText('Bug Title *')).toBeInTheDocument()
      expect(screen.getByLabelText('Description *')).toBeInTheDocument()
      expect(screen.getByLabelText('Project *')).toBeInTheDocument()
      expect(screen.getByLabelText('Priority')).toBeInTheDocument()
      expect(screen.getByLabelText('Severity')).toBeInTheDocument()
      expect(screen.getByLabelText('Assign To')).toBeInTheDocument()
    })

    test('fetches projects and users on mount', async () => {
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockUsers, error: null })

      render(
        <TestWrapper>
          <CreateBug />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(supabase.from).toHaveBeenCalledWith(TABLES.PROJECTS)
        expect(supabase.from).toHaveBeenCalledWith(TABLES.USERS)
      })
    })

    test('populates project dropdown with fetched data', async () => {
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockUsers, error: null })

      render(
        <TestWrapper>
          <CreateBug />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByText('Project Alpha')).toBeInTheDocument()
        expect(screen.getByText('Project Beta')).toBeInTheDocument()
      })
    })

    test('populates user dropdown with fetched data', async () => {
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockUsers, error: null })

      render(
        <TestWrapper>
          <CreateBug />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByText('John Doe (developer)')).toBeInTheDocument()
        expect(screen.getByText('Jane Smith (tester)')).toBeInTheDocument()
      })
    })

    test('sets default project when only one project exists', async () => {
      const singleProject = [{ id: 'project-1', name: 'Single Project' }]
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: singleProject, error: null })
        .mockResolvedValueOnce({ data: mockUsers, error: null })

      render(
        <TestWrapper>
          <CreateBug />
        </TestWrapper>
      )

      await waitFor(() => {
        const projectSelect = screen.getByLabelText('Project *')
        expect(projectSelect.value).toBe('project-1')
      })
    })

    test('handles fetch errors gracefully', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      mockSupabaseChain.select
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce({ data: mockUsers, error: null })

      render(
        <TestWrapper>
          <CreateBug />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalledWith('Error fetching projects:', expect.any(Error))
      })

      consoleSpy.mockRestore()
    })
  })

  describe('Form Input Handling', () => {
    test('updates form data on input change', async () => {
      const user = userEvent.setup()
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockUsers, error: null })

      render(
        <TestWrapper>
          <CreateBug />
        </TestWrapper>
      )

      const titleInput = screen.getByLabelText('Bug Title *')
      const descriptionInput = screen.getByLabelText('Description *')

      await user.type(titleInput, 'Test Bug Title')
      await user.type(descriptionInput, 'Test bug description')

      expect(titleInput.value).toBe('Test Bug Title')
      expect(descriptionInput.value).toBe('Test bug description')
    })

    test('clears validation errors on input change', async () => {
      const user = userEvent.setup()
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockUsers, error: null })

      render(
        <TestWrapper>
          <CreateBug />
        </TestWrapper>
      )

      // Trigger validation error
      await user.click(screen.getByRole('button', { name: /create bug report/i }))
      expect(screen.getByText('Title is required')).toBeInTheDocument()

      // Clear error by typing
      const titleInput = screen.getByLabelText('Bug Title *')
      await user.type(titleInput, 'Test')
      expect(screen.queryByText('Title is required')).not.toBeInTheDocument()
    })

    test('handles all form field changes correctly', async () => {
      const user = userEvent.setup()
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockUsers, error: null })

      render(
        <TestWrapper>
          <CreateBug />
        </TestWrapper>
      )

      // Wait for dropdowns to populate
      await waitFor(() => {
        expect(screen.getByText('Project Alpha')).toBeInTheDocument()
      })

      // Fill all form fields
      await user.type(screen.getByLabelText('Bug Title *'), 'Test Bug')
      await user.type(screen.getByLabelText('Description *'), 'Bug description')
      await user.selectOptions(screen.getByLabelText('Project *'), 'project-1')
      await user.selectOptions(screen.getByLabelText('Priority'), 'high')
      await user.selectOptions(screen.getByLabelText('Severity'), 'major')
      await user.selectOptions(screen.getByLabelText('Assign To'), 'user-2')
      await user.type(screen.getByLabelText('Steps to Reproduce'), 'Steps here')
      await user.type(screen.getByLabelText('Expected Behavior'), 'Expected behavior')
      await user.type(screen.getByLabelText('Actual Behavior'), 'Actual behavior')
      await user.type(screen.getByLabelText('Environment Information'), 'Environment info')
      await user.type(screen.getByLabelText('Browser Information'), 'Browser info')
      await user.type(screen.getByLabelText('File Path'), '/path/to/file')

      // Verify values
      expect(screen.getByDisplayValue('Test Bug')).toBeInTheDocument()
      expect(screen.getByDisplayValue('Bug description')).toBeInTheDocument()
      expect(screen.getByDisplayValue('project-1')).toBeInTheDocument()
      expect(screen.getByDisplayValue('high')).toBeInTheDocument()
      expect(screen.getByDisplayValue('major')).toBeInTheDocument()
      expect(screen.getByDisplayValue('user-2')).toBeInTheDocument()
    })
  })

  describe('Form Validation', () => {
    test('validates required fields', async () => {
      const user = userEvent.setup()
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockUsers, error: null })

      render(
        <TestWrapper>
          <CreateBug />
        </TestWrapper>
      )

      await user.click(screen.getByRole('button', { name: /create bug report/i }))

      expect(screen.getByText('Title is required')).toBeInTheDocument()
      expect(screen.getByText('Description is required')).toBeInTheDocument()
      expect(screen.getByText('Project is required')).toBeInTheDocument()
    })

    test('shows error styling on invalid fields', async () => {
      const user = userEvent.setup()
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockUsers, error: null })

      render(
        <TestWrapper>
          <CreateBug />
        </TestWrapper>
      )

      await user.click(screen.getByRole('button', { name: /create bug report/i }))

      expect(screen.getByLabelText('Bug Title *')).toHaveClass('error')
      expect(screen.getByLabelText('Description *')).toHaveClass('error')
      expect(screen.getByLabelText('Project *')).toHaveClass('error')
    })

    test('passes validation with required fields filled', async () => {
      const user = userEvent.setup()
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockUsers, error: null })
      mockSupabaseChain.insert.mockResolvedValueOnce({ 
        data: { id: 'bug-1' }, 
        error: null 
      })

      render(
        <TestWrapper>
          <CreateBug />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByText('Project Alpha')).toBeInTheDocument()
      })

      // Fill required fields
      await user.type(screen.getByLabelText('Bug Title *'), 'Test Bug')
      await user.type(screen.getByLabelText('Description *'), 'Bug description')
      await user.selectOptions(screen.getByLabelText('Project *'), 'project-1')

      await user.click(screen.getByRole('button', { name: /create bug report/i }))

      expect(screen.queryByText('Title is required')).not.toBeInTheDocument()
      expect(screen.queryByText('Description is required')).not.toBeInTheDocument()
      expect(screen.queryByText('Project is required')).not.toBeInTheDocument()
    })
  })

  describe('Form Submission', () => {
    test('submits form with correct data', async () => {
      const user = userEvent.setup()
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockUsers, error: null })
      mockSupabaseChain.insert.mockResolvedValueOnce({ 
        data: { id: 'bug-1' }, 
        error: null 
      })

      render(
        <TestWrapper>
          <CreateBug />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByText('Project Alpha')).toBeInTheDocument()
      })

      // Fill form
      await user.type(screen.getByLabelText('Bug Title *'), 'Test Bug')
      await user.type(screen.getByLabelText('Description *'), 'Bug description')
      await user.selectOptions(screen.getByLabelText('Project *'), 'project-1')
      await user.selectOptions(screen.getByLabelText('Assign To'), 'user-2')

      await user.click(screen.getByRole('button', { name: /create bug report/i }))

      await waitFor(() => {
        expect(mockSupabaseChain.insert).toHaveBeenCalledWith([{
          title: 'Test Bug',
          description: 'Bug description',
          priority: 'medium',
          severity: 'minor',
          project_id: 'project-1',
          assignee_id: 'user-2',
          steps_to_reproduce: '',
          expected_behavior: '',
          actual_behavior: '',
          environment_info: '',
          browser_info: '',
          file_path: '',
          reporter_id: 'user-1'
        }])
      })
    })

    test('handles unassigned bug correctly', async () => {
      const user = userEvent.setup()
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockUsers, error: null })
      mockSupabaseChain.insert.mockResolvedValueOnce({ 
        data: { id: 'bug-1' }, 
        error: null 
      })

      render(
        <TestWrapper>
          <CreateBug />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByText('Project Alpha')).toBeInTheDocument()
      })

      // Fill form without assignee
      await user.type(screen.getByLabelText('Bug Title *'), 'Test Bug')
      await user.type(screen.getByLabelText('Description *'), 'Bug description')
      await user.selectOptions(screen.getByLabelText('Project *'), 'project-1')

      await user.click(screen.getByRole('button', { name: /create bug report/i }))

      await waitFor(() => {
        expect(mockSupabaseChain.insert).toHaveBeenCalledWith([
          expect.objectContaining({
            assignee_id: null
          })
        ])
      })
    })

    test('shows loading state during submission', async () => {
      const user = userEvent.setup()
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockUsers, error: null })
      mockSupabaseChain.insert.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)))

      render(
        <TestWrapper>
          <CreateBug />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByText('Project Alpha')).toBeInTheDocument()
      })

      // Fill and submit form
      await user.type(screen.getByLabelText('Bug Title *'), 'Test Bug')
      await user.type(screen.getByLabelText('Description *'), 'Bug description')
      await user.selectOptions(screen.getByLabelText('Project *'), 'project-1')
      await user.click(screen.getByRole('button', { name: /create bug report/i }))

      // Check loading state
      expect(screen.getByText('Creating Bug...')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /creating bug/i })).toBeDisabled()
      
      // Check form fields are disabled
      expect(screen.getByLabelText('Bug Title *')).toBeDisabled()
      expect(screen.getByLabelText('Description *')).toBeDisabled()
    })

    test('navigates to bug detail on successful creation', async () => {
      const user = userEvent.setup()
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockUsers, error: null })
      mockSupabaseChain.insert.mockResolvedValueOnce({ 
        data: { id: 'bug-123' }, 
        error: null 
      })

      render(
        <TestWrapper>
          <CreateBug />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByText('Project Alpha')).toBeInTheDocument()
      })

      // Fill and submit form
      await user.type(screen.getByLabelText('Bug Title *'), 'Test Bug')
      await user.type(screen.getByLabelText('Description *'), 'Bug description')
      await user.selectOptions(screen.getByLabelText('Project *'), 'project-1')
      await user.click(screen.getByRole('button', { name: /create bug report/i }))

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/bugs/bug-123')
      })
    })

    test('handles submission error', async () => {
      const user = userEvent.setup()
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockUsers, error: null })
      mockSupabaseChain.insert.mockRejectedValueOnce(new Error('Database error'))

      render(
        <TestWrapper>
          <CreateBug />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByText('Project Alpha')).toBeInTheDocument()
      })

      // Fill and submit form
      await user.type(screen.getByLabelText('Bug Title *'), 'Test Bug')
      await user.type(screen.getByLabelText('Description *'), 'Bug description')
      await user.selectOptions(screen.getByLabelText('Project *'), 'project-1')
      await user.click(screen.getByRole('button', { name: /create bug report/i }))

      await waitFor(() => {
        expect(screen.getByText('Failed to create bug. Please try again.')).toBeInTheDocument()
      })

      consoleSpy.mockRestore()
    })

    test('sends bug to Freely AI on successful creation', async () => {
      const user = userEvent.setup()
      sendBugToFreely.mockResolvedValueOnce({ 
        success: true, 
        bug_report_id: 'freely-report-123' 
      })
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockUsers, error: null })
      mockSupabaseChain.insert.mockResolvedValueOnce({ 
        data: { id: 'bug-123', title: 'Test Bug', description: 'Bug description' }, 
        error: null 
      })

      render(
        <TestWrapper>
          <CreateBug />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByText('Project Alpha')).toBeInTheDocument()
      })

      // Fill form
      await user.type(screen.getByLabelText('Bug Title *'), 'Test Bug')
      await user.type(screen.getByLabelText('Description *'), 'Bug description')
      await user.selectOptions(screen.getByLabelText('Project *'), 'project-1')
      await user.type(screen.getByLabelText('File Path'), 'src/App.js')
      await user.click(screen.getByRole('button', { name: /create bug report/i }))

      await waitFor(() => {
        expect(sendBugToFreely).toHaveBeenCalledWith(
          expect.objectContaining({
            id: 'bug-123',
            title: 'Test Bug',
            description: 'Bug description',
            reporter: mockUserProfile
          })
        )
      })
    })

    test('handles Freely AI webhook failure gracefully', async () => {
      const user = userEvent.setup()
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      sendBugToFreely.mockRejectedValueOnce(new Error('Webhook failed'))
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockUsers, error: null })
      mockSupabaseChain.insert.mockResolvedValueOnce({ 
        data: { id: 'bug-123' }, 
        error: null 
      })

      render(
        <TestWrapper>
          <CreateBug />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByText('Project Alpha')).toBeInTheDocument()
      })

      // Fill form
      await user.type(screen.getByLabelText('Bug Title *'), 'Test Bug')
      await user.type(screen.getByLabelText('Description *'), 'Bug description')
      await user.selectOptions(screen.getByLabelText('Project *'), 'project-1')
      await user.click(screen.getByRole('button', { name: /create bug report/i }))

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/bugs/bug-123')
        expect(consoleSpy).toHaveBeenCalledWith('⚠️ Failed to send to Freely AI:', expect.any(Error))
      })

      consoleSpy.mockRestore()
    })
  })

  describe('Navigation', () => {
    test('navigates back to bugs list on back button click', async () => {
      const user = userEvent.setup()
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockUsers, error: null })

      render(
        <TestWrapper>
          <CreateBug />
        </TestWrapper>
      )

      const backButton = screen.getByRole('button', { name: '' }) // Button with only icon
      await user.click(backButton)

      expect(mockNavigate).toHaveBeenCalledWith('/bugs')
    })

    test('navigates back to bugs list on cancel button click', async () => {
      const user = userEvent.setup()
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockUsers, error: null })

      render(
        <TestWrapper>
          <CreateBug />
        </TestWrapper>
      )

      const cancelButton = screen.getByRole('button', { name: /cancel/i })
      await user.click(cancelButton)

      expect(mockNavigate).toHaveBeenCalledWith('/bugs')
    })
  })

  describe('Priority and Severity Options', () => {
    test('renders all priority options', async () => {
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockUsers, error: null })

      render(
        <TestWrapper>
          <CreateBug />
        </TestWrapper>
      )

      const prioritySelect = screen.getByLabelText('Priority')
      
      Object.values(BUG_PRIORITY).forEach(priority => {
        expect(screen.getByText(priority.toUpperCase())).toBeInTheDocument()
      })
    })

    test('renders all severity options', async () => {
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockUsers, error: null })

      render(
        <TestWrapper>
          <CreateBug />
        </TestWrapper>
      )

      const severitySelect = screen.getByLabelText('Severity')
      
      Object.values(BUG_SEVERITY).forEach(severity => {
        expect(screen.getByText(severity.toUpperCase())).toBeInTheDocument()
      })
    })

    test('has correct default priority and severity values', async () => {
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockProjects, error: null })
        .mockResolvedValueOnce({ data: mockUsers, error: null })

      render(
        <TestWrapper>
          <CreateBug />
        </TestWrapper>
      )

      expect(screen.getByDisplayValue('medium')).toBeInTheDocument()
      expect(screen.getByDisplayValue('minor')).toBeInTheDocument()
    })
  })
})