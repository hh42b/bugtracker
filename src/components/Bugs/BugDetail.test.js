import React from 'react'
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { format } from 'date-fns'
import BugDetail from './BugDetail'
import { useAuth } from '../../contexts/AuthContext'

// Mock dependencies
jest.mock('../../contexts/AuthContext')
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useParams: () => ({ id: '123' }),
  useNavigate: () => jest.fn()
}))

jest.mock('../../config/supabase', () => {
  const mockSupabase = {
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn(),
          order: jest.fn(() => ({
            ascending: jest.fn()
          }))
        }))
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
      BUGS: 'bugs',
      COMMENTS: 'comments',
      ATTACHMENTS: 'attachments',
      USERS: 'users'
    }
  }
})

// Mock components
jest.mock('../Common/LoadingSpinner', () => ({ message }) => (
  <div data-testid="loading-spinner">{message}</div>
))
jest.mock('../Common/StatusBadge', () => ({ status }) => (
  <div data-testid="status-badge">{status}</div>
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

const mockBugData = {
  id: '123',
  title: 'Test Bug',
  description: 'This is a test bug description',
  status: 'open',
  priority: 'high',
  severity: 'major',
  reporter_id: 'user1',
  assignee_id: 'user2',
  project_id: 'proj1',
  created_at: '2024-01-15T10:00:00Z',
  updated_at: '2024-01-16T11:00:00Z',
  project: { name: 'Test Project' },
  reporter: { full_name: 'John Doe', email: 'john@test.com' },
  assignee: { full_name: 'Jane Smith', email: 'jane@test.com' }
}

const mockComments = [
  {
    id: '1',
    content: 'First comment',
    created_at: '2024-01-15T12:00:00Z',
    user: { full_name: 'Alice Johnson' }
  },
  {
    id: '2',
    content: 'Second comment',
    created_at: '2024-01-16T09:00:00Z',
    user: { full_name: 'Bob Wilson' }
  }
]

const mockAttachments = [
  {
    id: '1',
    file_name: 'screenshot.png',
    created_at: '2024-01-15T11:30:00Z',
    uploader: { full_name: 'Test User' }
  }
]

const mockUsers = [
  { id: 'user1', full_name: 'John Doe', email: 'john@test.com' },
  { id: 'user2', full_name: 'Jane Smith', email: 'jane@test.com' }
]

const renderBugDetail = (authContextValue = {}) => {
  const defaultAuthContext = {
    userProfile: { id: 'user1', role: 'admin' }
  }

  useAuth.mockReturnValue({ ...defaultAuthContext, ...authContextValue })

  return render(
    <BrowserRouter>
      <BugDetail />
    </BrowserRouter>
  )
}

// Get the mock from the module
const { supabase: mockSupabase } = require('../../config/supabase')

describe('BugDetail', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    
    // Setup default successful responses
    const mockBugQuery = {
      single: jest.fn().mockResolvedValue({ data: mockBugData, error: null })
    }
    const mockCommentsQuery = {
      order: jest.fn().mockResolvedValue({ data: mockComments, error: null })
    }
    const mockAttachmentsQuery = {
      order: jest.fn().mockResolvedValue({ data: mockAttachments, error: null })
    }
    const mockUsersQuery = {
      order: jest.fn().mockResolvedValue({ data: mockUsers, error: null })
    }

    mockSupabase.from.mockImplementation((table) => {
      if (table === 'bugs') {
        return {
          select: jest.fn(() => ({
            eq: jest.fn(() => mockBugQuery)
          }))
        }
      }
      if (table === 'comments') {
        return {
          select: jest.fn(() => ({
            eq: jest.fn(() => mockCommentsQuery)
          }))
        }
      }
      if (table === 'attachments') {
        return {
          select: jest.fn(() => ({
            eq: jest.fn(() => mockAttachmentsQuery)
          }))
        }
      }
      if (table === 'users') {
        return {
          select: jest.fn(() => mockUsersQuery)
        }
      }
      return {
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn().mockResolvedValue({ data: null, error: null }),
            order: jest.fn().mockResolvedValue({ data: [], error: null })
          }))
        }))
      }
    })
  })

  test('renders loading spinner initially', () => {
    renderBugDetail()
    expect(screen.getByTestId('loading-spinner')).toHaveTextContent('Loading bug details...')
  })

  test('displays bug details when loaded successfully', async () => {
    renderBugDetail()

    await waitFor(() => {
      expect(screen.getByText('Bug #123')).toBeInTheDocument()
      expect(screen.getByText('Test Bug')).toBeInTheDocument()
      expect(screen.getByText('This is a test bug description')).toBeInTheDocument()
    })
  })

  test('displays bug status badge', async () => {
    renderBugDetail()

    await waitFor(() => {
      expect(screen.getByTestId('status-badge')).toHaveTextContent('open')
    })
  })

  test('displays bug information in sidebar', async () => {
    renderBugDetail()

    await waitFor(() => {
      expect(screen.getByText('Test Project')).toBeInTheDocument()
      expect(screen.getByText('John Doe')).toBeInTheDocument()
      expect(screen.getByText('Jane Smith')).toBeInTheDocument()
    })
  })

  test('displays comments when available', async () => {
    renderBugDetail()

    await waitFor(() => {
      expect(screen.getByText('Comments (2)')).toBeInTheDocument()
      expect(screen.getByText('First comment')).toBeInTheDocument()
      expect(screen.getByText('Second comment')).toBeInTheDocument()
      expect(screen.getByText('Alice Johnson')).toBeInTheDocument()
      expect(screen.getByText('Bob Wilson')).toBeInTheDocument()
    })
  })

  test('displays attachments when available', async () => {
    renderBugDetail()

    await waitFor(() => {
      expect(screen.getByText('Attachments (1)')).toBeInTheDocument()
      expect(screen.getByText('screenshot.png')).toBeInTheDocument()
      expect(screen.getByText(/Uploaded by Test User/)).toBeInTheDocument()
    })
  })

  test('shows edit and delete buttons for admin users', async () => {
    renderBugDetail({ userProfile: { id: 'user1', role: 'admin' } })

    await waitFor(() => {
      expect(screen.getByText('Edit')).toBeInTheDocument()
      expect(screen.getByText('Delete')).toBeInTheDocument()
    })
  })

  test('shows edit and delete buttons for bug reporter', async () => {
    renderBugDetail({ userProfile: { id: 'user1', role: 'tracker' } })

    await waitFor(() => {
      expect(screen.getByText('Edit')).toBeInTheDocument()
      expect(screen.getByText('Delete')).toBeInTheDocument()
    })
  })

  test('hides edit and delete buttons for unauthorized users', async () => {
    renderBugDetail({ userProfile: { id: 'other-user', role: 'tracker' } })

    await waitFor(() => {
      expect(screen.queryByText('Edit')).not.toBeInTheDocument()
      expect(screen.queryByText('Delete')).not.toBeInTheDocument()
    })
  })

  test('opens edit modal when edit button is clicked', async () => {
    renderBugDetail()

    await waitFor(() => {
      const editButton = screen.getByText('Edit')
      fireEvent.click(editButton)
    })

    expect(screen.getByTestId('modal-title')).toHaveTextContent('Edit Bug')
    expect(screen.getByDisplayValue('Test Bug')).toBeInTheDocument()
    expect(screen.getByDisplayValue('This is a test bug description')).toBeInTheDocument()
  })

  test('opens delete modal when delete button is clicked', async () => {
    renderBugDetail()

    await waitFor(() => {
      const deleteButton = screen.getByText('Delete')
      fireEvent.click(deleteButton)
    })

    expect(screen.getByTestId('modal-title')).toHaveTextContent('Delete Bug')
    expect(screen.getByText(/Are you sure you want to delete this bug/)).toBeInTheDocument()
  })

  test('allows adding a new comment', async () => {
    const mockInsert = {
      insert: jest.fn().mockResolvedValue({ error: null })
    }
    mockSupabase.from.mockImplementation((table) => {
      if (table === 'comments') {
        return mockInsert
      }
      return {
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn().mockResolvedValue({ data: mockBugData, error: null }),
            order: jest.fn().mockResolvedValue({ data: mockComments, error: null })
          }))
        }))
      }
    })

    renderBugDetail({ userProfile: { id: 'user1', role: 'tracker' } })

    await waitFor(() => {
      const commentInput = screen.getByPlaceholderText('Add a comment...')
      fireEvent.change(commentInput, { target: { value: 'New test comment' } })

      const addButton = screen.getByText('Add Comment')
      fireEvent.click(addButton)
    })

    expect(mockInsert.insert).toHaveBeenCalledWith([{
      bug_id: '123',
      user_id: 'user1',
      content: 'New test comment'
    }])
  })

  test('handles bug fetch error gracefully', async () => {
    const mockErrorQuery = {
      single: jest.fn().mockResolvedValue({ 
        data: null, 
        error: { message: 'Bug not found' } 
      })
    }
    
    mockSupabase.from.mockImplementation((table) => {
      if (table === 'bugs') {
        return {
          select: jest.fn(() => ({
            eq: jest.fn(() => mockErrorQuery)
          }))
        }
      }
      return {
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn().mockResolvedValue({ data: null, error: null }),
            order: jest.fn().mockResolvedValue({ data: [], error: null })
          }))
        })),
        order: jest.fn().mockResolvedValue({ data: [], error: null })
      }
    })

    renderBugDetail()

    await waitFor(() => {
      expect(screen.getByText('Bug not found.')).toBeInTheDocument()
      expect(screen.getByText('Back to Bugs')).toBeInTheDocument()
    })
  })

  test('displays no comments message when there are none', async () => {
    const mockEmptyCommentsQuery = {
      order: jest.fn().mockResolvedValue({ data: [], error: null })
    }
    
    mockSupabase.from.mockImplementation((table) => {
      if (table === 'bugs') {
        return {
          select: jest.fn(() => ({
            eq: jest.fn(() => ({
              single: jest.fn().mockResolvedValue({ data: mockBugData, error: null })
            }))
          }))
        }
      }
      if (table === 'comments') {
        return {
          select: jest.fn(() => ({
            eq: jest.fn(() => mockEmptyCommentsQuery)
          }))
        }
      }
      if (table === 'attachments') {
        return {
          select: jest.fn(() => ({
            eq: jest.fn(() => ({
              order: jest.fn().mockResolvedValue({ data: [], error: null })
            }))
          }))
        }
      }
      if (table === 'users') {
        return {
          select: jest.fn(() => ({
            order: jest.fn().mockResolvedValue({ data: mockUsers, error: null })
          }))
        }
      }
      return {
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn().mockResolvedValue({ data: null, error: null }),
            order: jest.fn().mockResolvedValue({ data: [], error: null })
          }))
        }))
      }
    })

    renderBugDetail()

    await waitFor(() => {
      expect(screen.getByText('Comments (0)')).toBeInTheDocument()
      expect(screen.getByText('No comments yet. Be the first to comment!')).toBeInTheDocument()
    })
  })

  test('validates comment input before submission', async () => {
    renderBugDetail()

    await waitFor(() => {
      const addButton = screen.getByText('Add Comment')
      expect(addButton).toBeDisabled()
    })

    const commentInput = screen.getByPlaceholderText('Add a comment...')
    fireEvent.change(commentInput, { target: { value: '   ' } }) // Only whitespace

    expect(screen.getByText('Add Comment')).toBeDisabled()
  })

  test('handles comment submission error', async () => {
    const mockErrorInsert = {
      insert: jest.fn().mockResolvedValue({ error: { message: 'Insert failed' } })
    }
    
    mockSupabase.from.mockImplementation((table) => {
      if (table === 'comments') {
        return mockErrorInsert
      }
      return {
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn().mockResolvedValue({ data: mockBugData, error: null }),
            order: jest.fn().mockResolvedValue({ data: [], error: null })
          }))
        })),
        order: jest.fn().mockResolvedValue({ data: mockUsers, error: null })
      }
    })

    // Suppress console.error for this test
    const originalError = console.error
    console.error = jest.fn()

    renderBugDetail({ userProfile: { id: 'user1', role: 'tracker' } })

    await waitFor(() => {
      const commentInput = screen.getByPlaceholderText('Add a comment...')
      fireEvent.change(commentInput, { target: { value: 'Test comment' } })

      const addButton = screen.getByText('Add Comment')
      fireEvent.click(addButton)
    })

    await waitFor(() => {
      expect(screen.getByText('Failed to add comment')).toBeInTheDocument()
    })

    console.error = originalError
  })

  test('formats dates correctly', async () => {
    renderBugDetail()

    await waitFor(() => {
      const createdDate = format(new Date(mockBugData.created_at), 'MMM dd, yyyy HH:mm')
      const updatedDate = format(new Date(mockBugData.updated_at), 'MMM dd, yyyy HH:mm')
      
      expect(screen.getByText(createdDate)).toBeInTheDocument()
      expect(screen.getByText(updatedDate)).toBeInTheDocument()
    })
  })

  test('handles priority and severity display correctly', async () => {
    renderBugDetail()

    await waitFor(() => {
      expect(screen.getByText('High')).toBeInTheDocument() // Priority
      expect(screen.getByText('Major')).toBeInTheDocument() // Severity
    })
  })
})