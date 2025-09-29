import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import Dashboard from './Dashboard'
import { useAuth } from '../../contexts/AuthContext'
import { supabase, TABLES } from '../../config/supabase'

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
    TEST_CASES: 'test_cases',
    TEST_RUNS: 'test_runs'
  }
}))

// Mock react-router-dom
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  Link: ({ children, to, ...props }) => (
    <a href={to} {...props}>{children}</a>
  )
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

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  Bug: () => <div data-testid="bug-icon" />,
  Plus: () => <div data-testid="plus-icon" />,
  TrendingUp: () => <div data-testid="trending-up-icon" />,
  Clock: () => <div data-testid="clock-icon" />,
  CheckCircle: () => <div data-testid="check-circle-icon" />,
  AlertTriangle: () => <div data-testid="alert-triangle-icon" />,
  Users: () => <div data-testid="users-icon" />,
  Calendar: () => <div data-testid="calendar-icon" />,
  FileText: () => <div data-testid="file-text-icon" />,
  Play: () => <div data-testid="play-icon" />,
  Target: () => <div data-testid="target-icon" />,
  Activity: () => <div data-testid="activity-icon" />
}))

// Mock date-fns
jest.mock('date-fns', () => ({
  format: jest.fn((date, formatString) => {
    return '2024-01-15'
  })
}))

// Test wrapper component
const TestWrapper = ({ children }) => (
  <BrowserRouter>
    {children}
  </BrowserRouter>
)

describe('Dashboard Component', () => {
  const mockUserProfile = { id: 'user-1', full_name: 'John Doe', role: 'developer' }
  const mockIsAdmin = jest.fn()

  const mockBugs = [
    {
      id: 'bug-1',
      title: 'Test Bug 1',
      status: 'open',
      priority: 'high',
      reporter_id: 'user-1',
      assignee_id: 'user-1',
      created_at: '2024-01-15T10:00:00Z',
      reporter: { full_name: 'John Doe' },
      assignee: { full_name: 'John Doe' }
    },
    {
      id: 'bug-2',
      title: 'Test Bug 2',
      status: 'in_progress',
      priority: 'medium',
      reporter_id: 'user-2',
      assignee_id: null,
      created_at: '2024-01-14T10:00:00Z',
      reporter: { full_name: 'Jane Smith' },
      assignee: null
    },
    {
      id: 'bug-3',
      title: 'Test Bug 3',
      status: 'resolved',
      priority: 'low',
      reporter_id: 'user-1',
      assignee_id: 'user-2',
      created_at: '2024-01-13T10:00:00Z',
      reporter: { full_name: 'John Doe' },
      assignee: { full_name: 'Jane Smith' }
    }
  ]

  const mockTestCases = [
    { id: 'tc-1', status: 'active' },
    { id: 'tc-2', status: 'active' },
    { id: 'tc-3', status: 'inactive' }
  ]

  const mockTestRuns = [
    { id: 'tr-1', status: 'running' },
    { id: 'tr-2', status: 'completed' }
  ]

  const mockSupabaseChain = {
    select: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    order: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis()
  }

  beforeEach(() => {
    jest.clearAllMocks()
    useAuth.mockReturnValue({
      userProfile: mockUserProfile,
      isAdmin: mockIsAdmin
    })
    
    supabase.from.mockReturnValue(mockSupabaseChain)
    mockIsAdmin.mockReturnValue(false)

    // Mock console.log to avoid cluttering test output
    jest.spyOn(console, 'log').mockImplementation()
  })

  afterEach(() => {
    console.log.mockRestore()
  })

  describe('Initial Render and Data Fetching', () => {
    test('shows loading spinner initially', () => {
      mockSupabaseChain.select.mockImplementation(() => new Promise(() => {})) // Never resolves

      render(
        <TestWrapper>
          <Dashboard />
        </TestWrapper>
      )

      expect(screen.getByTestId('loading-spinner')).toBeInTheDocument()
    })

    test('fetches dashboard data on mount', async () => {
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockBugs, error: null })
        .mockResolvedValueOnce({ data: mockTestCases, error: null })
        .mockResolvedValueOnce({ data: mockTestRuns, error: null })
        .mockResolvedValueOnce({ data: mockBugs.slice(0, 5), error: null })

      render(
        <TestWrapper>
          <Dashboard />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(supabase.from).toHaveBeenCalledWith(TABLES.BUGS)
        expect(supabase.from).toHaveBeenCalledWith(TABLES.TEST_CASES)
        expect(supabase.from).toHaveBeenCalledWith(TABLES.TEST_RUNS)
      })
    })

    test('renders dashboard title and greeting', async () => {
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockBugs, error: null })
        .mockResolvedValueOnce({ data: mockTestCases, error: null })
        .mockResolvedValueOnce({ data: mockTestRuns, error: null })
        .mockResolvedValueOnce({ data: mockBugs.slice(0, 5), error: null })

      render(
        <TestWrapper>
          <Dashboard />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByText('Dashboard')).toBeInTheDocument()
        expect(screen.getByText('Welcome back, John Doe!')).toBeInTheDocument()
      })
    })
  })

  describe('Statistics Display', () => {
    test('displays bug statistics correctly', async () => {
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockBugs, error: null })
        .mockResolvedValueOnce({ data: mockTestCases, error: null })
        .mockResolvedValueOnce({ data: mockTestRuns, error: null })
        .mockResolvedValueOnce({ data: mockBugs.slice(0, 5), error: null })

      render(
        <TestWrapper>
          <Dashboard />
        </TestWrapper>
      )

      await waitFor(() => {
        // Total bugs
        expect(screen.getByText('Total Bugs')).toBeInTheDocument()
        expect(screen.getByText('3')).toBeInTheDocument()

        // Open bugs
        expect(screen.getByText('Open Bugs')).toBeInTheDocument()
        expect(screen.getByText('1')).toBeInTheDocument()

        // In Progress bugs
        expect(screen.getByText('In Progress')).toBeInTheDocument()

        // Resolved bugs
        expect(screen.getByText('Resolved Bugs')).toBeInTheDocument()
      })
    })

    test('displays user-specific statistics', async () => {
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockBugs, error: null })
        .mockResolvedValueOnce({ data: mockTestCases, error: null })
        .mockResolvedValueOnce({ data: mockTestRuns, error: null })
        .mockResolvedValueOnce({ data: mockBugs.slice(0, 5), error: null })

      render(
        <TestWrapper>
          <Dashboard />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByText('My Bugs')).toBeInTheDocument()
        expect(screen.getByText('Assigned to Me')).toBeInTheDocument()
      })
    })

    test('displays test case statistics', async () => {
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockBugs, error: null })
        .mockResolvedValueOnce({ data: mockTestCases, error: null })
        .mockResolvedValueOnce({ data: mockTestRuns, error: null })
        .mockResolvedValueOnce({ data: mockBugs.slice(0, 5), error: null })

      render(
        <TestWrapper>
          <Dashboard />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByText('Test Cases')).toBeInTheDocument()
        expect(screen.getByText('Active Tests')).toBeInTheDocument()
      })
    })

    test('displays test run statistics', async () => {
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockBugs, error: null })
        .mockResolvedValueOnce({ data: mockTestCases, error: null })
        .mockResolvedValueOnce({ data: mockTestRuns, error: null })
        .mockResolvedValueOnce({ data: mockBugs.slice(0, 5), error: null })

      render(
        <TestWrapper>
          <Dashboard />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByText('Test Runs')).toBeInTheDocument()
        expect(screen.getByText('Active Runs')).toBeInTheDocument()
      })
    })

    test('calculates statistics correctly', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation()
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockBugs, error: null })
        .mockResolvedValueOnce({ data: mockTestCases, error: null })
        .mockResolvedValueOnce({ data: mockTestRuns, error: null })
        .mockResolvedValueOnce({ data: mockBugs.slice(0, 5), error: null })

      render(
        <TestWrapper>
          <Dashboard />
        </TestWrapper>
      )

      await waitFor(() => {
        // Check if statistics are calculated correctly
        // Total bugs: 3
        // Open bugs: 1 (status: 'open')
        // In progress: 1 (status: 'in_progress')
        // Resolved: 1 (status: 'resolved')
        // My bugs (reporter): 2 (bug-1, bug-3)
        // Assigned to me: 1 (bug-1)
        
        expect(screen.getByText('3')).toBeInTheDocument() // Total bugs
        expect(screen.getByText('1')).toBeInTheDocument() // Various counts should appear
      })

      consoleSpy.mockRestore()
    })
  })

  describe('Recent Bugs Section', () => {
    test('displays recent bugs section', async () => {
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockBugs, error: null })
        .mockResolvedValueOnce({ data: mockTestCases, error: null })
        .mockResolvedValueOnce({ data: mockTestRuns, error: null })
        .mockResolvedValueOnce({ data: mockBugs.slice(0, 5), error: null })

      render(
        <TestWrapper>
          <Dashboard />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByText('Recent Bug Reports')).toBeInTheDocument()
      })
    })

    test('displays recent bugs with correct data', async () => {
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockBugs, error: null })
        .mockResolvedValueOnce({ data: mockTestCases, error: null })
        .mockResolvedValueOnce({ data: mockTestRuns, error: null })
        .mockResolvedValueOnce({ data: mockBugs.slice(0, 2), error: null })

      render(
        <TestWrapper>
          <Dashboard />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByText('Test Bug 1')).toBeInTheDocument()
        expect(screen.getByText('Test Bug 2')).toBeInTheDocument()
        expect(screen.getByText('John Doe')).toBeInTheDocument()
        expect(screen.getByText('Jane Smith')).toBeInTheDocument()
      })
    })

    test('shows empty state when no recent bugs', async () => {
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: [], error: null })
        .mockResolvedValueOnce({ data: [], error: null })
        .mockResolvedValueOnce({ data: [], error: null })
        .mockResolvedValueOnce({ data: [], error: null })

      render(
        <TestWrapper>
          <Dashboard />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByText('No recent bugs found')).toBeInTheDocument()
        expect(screen.getByText('Report New Bug')).toBeInTheDocument()
      })
    })
  })

  describe('Quick Actions', () => {
    test('renders quick action buttons', async () => {
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockBugs, error: null })
        .mockResolvedValueOnce({ data: mockTestCases, error: null })
        .mockResolvedValueOnce({ data: mockTestRuns, error: null })
        .mockResolvedValueOnce({ data: mockBugs.slice(0, 5), error: null })

      render(
        <TestWrapper>
          <Dashboard />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByText('Quick Actions')).toBeInTheDocument()
        expect(screen.getByText('Report New Bug')).toBeInTheDocument()
        expect(screen.getByText('View All Bugs')).toBeInTheDocument()
        expect(screen.getByText('Create Test Case')).toBeInTheDocument()
        expect(screen.getByText('Run Tests')).toBeInTheDocument()
      })
    })

    test('quick action links point to correct routes', async () => {
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockBugs, error: null })
        .mockResolvedValueOnce({ data: mockTestCases, error: null })
        .mockResolvedValueOnce({ data: mockTestRuns, error: null })
        .mockResolvedValueOnce({ data: mockBugs.slice(0, 5), error: null })

      render(
        <TestWrapper>
          <Dashboard />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByText('Report New Bug').closest('a')).toHaveAttribute('href', '/bugs/new')
        expect(screen.getByText('View All Bugs').closest('a')).toHaveAttribute('href', '/bugs')
        expect(screen.getByText('Create Test Case').closest('a')).toHaveAttribute('href', '/tests/new')
        expect(screen.getByText('Run Tests').closest('a')).toHaveAttribute('href', '/tests/run')
      })
    })
  })

  describe('Error Handling', () => {
    test('handles fetch error gracefully', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      mockSupabaseChain.select.mockRejectedValueOnce(new Error('Network error'))

      render(
        <TestWrapper>
          <Dashboard />
        </TestWrapper>
      )

      await waitFor(() => {
        // Component should still render even with errors
        expect(screen.getByText('Dashboard')).toBeInTheDocument()
        expect(screen.getByText('Welcome back, John Doe!')).toBeInTheDocument()
      })

      consoleSpy.mockRestore()
    })

    test('displays zero values when data fetch fails', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      mockSupabaseChain.select.mockRejectedValueOnce(new Error('Network error'))

      render(
        <TestWrapper>
          <Dashboard />
        </TestWrapper>
      )

      await waitFor(() => {
        // Should display default/zero values
        expect(screen.getByText('Total Bugs')).toBeInTheDocument()
        expect(screen.getByText('0')).toBeInTheDocument()
      })

      consoleSpy.mockRestore()
    })
  })

  describe('Responsive Design and Icons', () => {
    test('renders all necessary icons', async () => {
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockBugs, error: null })
        .mockResolvedValueOnce({ data: mockTestCases, error: null })
        .mockResolvedValueOnce({ data: mockTestRuns, error: null })
        .mockResolvedValueOnce({ data: mockBugs.slice(0, 5), error: null })

      render(
        <TestWrapper>
          <Dashboard />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByTestId('bug-icon')).toBeInTheDocument()
        expect(screen.getByTestId('trending-up-icon')).toBeInTheDocument()
        expect(screen.getByTestId('clock-icon')).toBeInTheDocument()
        expect(screen.getByTestId('check-circle-icon')).toBeInTheDocument()
        expect(screen.getByTestId('users-icon')).toBeInTheDocument()
        expect(screen.getByTestId('file-text-icon')).toBeInTheDocument()
        expect(screen.getByTestId('play-icon')).toBeInTheDocument()
      })
    })

    test('handles user profile changes', async () => {
      const { rerender } = render(
        <TestWrapper>
          <Dashboard />
        </TestWrapper>
      )

      // Update user profile
      const newUserProfile = { id: 'user-2', full_name: 'Jane Smith', role: 'tester' }
      useAuth.mockReturnValue({
        userProfile: newUserProfile,
        isAdmin: mockIsAdmin
      })

      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockBugs, error: null })
        .mockResolvedValueOnce({ data: mockTestCases, error: null })
        .mockResolvedValueOnce({ data: mockTestRuns, error: null })
        .mockResolvedValueOnce({ data: mockBugs.slice(0, 5), error: null })

      rerender(
        <TestWrapper>
          <Dashboard />
        </TestWrapper>
      )

      await waitFor(() => {
        expect(screen.getByText('Welcome back, Jane Smith!')).toBeInTheDocument()
      })
    })
  })

  describe('Admin Features', () => {
    test('shows admin-specific features when user is admin', async () => {
      mockIsAdmin.mockReturnValue(true)
      mockSupabaseChain.select
        .mockResolvedValueOnce({ data: mockBugs, error: null })
        .mockResolvedValueOnce({ data: mockTestCases, error: null })
        .mockResolvedValueOnce({ data: mockTestRuns, error: null })
        .mockResolvedValueOnce({ data: mockBugs.slice(0, 5), error: null })

      render(
        <TestWrapper>
          <Dashboard />
        </TestWrapper>
      )

      await waitFor(() => {
        // Admin should see all the same stats as regular users
        // Additional admin-only features would be tested here if they exist
        expect(screen.getByText('Total Bugs')).toBeInTheDocument()
        expect(screen.getByText('Dashboard')).toBeInTheDocument()
      })
    })
  })
})