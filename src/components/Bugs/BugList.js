import React, { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { supabase, TABLES, BUG_STATUS, BUG_PRIORITY } from '../../config/supabase'
import LoadingSpinner from '../Common/LoadingSpinner'
import StatusBadge from '../Common/StatusBadge'
import Modal from '../Common/Modal'
import SyncBugStatus from './SyncBugStatus'
import { 
  Bug, 
  Plus, 
  Search, 
  Filter,
  Calendar,
  User,
  AlertTriangle,
  Eye,
  Edit,
  Trash2
} from 'lucide-react'
import { format } from 'date-fns'
import ZencoderStatusBadge from './ZencoderStatusBadge'

const BugList = () => {
  const { userProfile, isAdmin } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [bugs, setBugs] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    status: searchParams.get('status') || '',
    priority: searchParams.get('priority') || '',
    assignee: searchParams.get('assignee') || '',
    reporter: searchParams.get('reporter') || ''
  })
  const [users, setUsers] = useState([])
  const [projects, setProjects] = useState([])
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, bug: null })
  const [message, setMessage] = useState({ type: '', text: '' })

  useEffect(() => {
    fetchUsers()
    fetchProjects()
  }, [])

  useEffect(() => {
    fetchBugs()
  }, [filters, userProfile])

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from(TABLES.USERS)
        .select('id, full_name')
        .order('full_name')

      if (error) throw error
      setUsers(data || [])
    } catch (error) {
      console.error('Error fetching users:', error)
    }
  }

  const fetchProjects = async () => {
    try {
      const { data, error } = await supabase
        .from(TABLES.PROJECTS)
        .select('id, name')
        .order('name')

      if (error) throw error
      setProjects(data || [])
    } catch (error) {
      console.error('Error fetching projects:', error)
    }
  }

  const fetchBugs = async () => {
    try {
      setLoading(true)

      let query = supabase
        .from(TABLES.BUGS)
        .select(`
          *,
          reporter:reporter_id(id, full_name),
          assignee:assignee_id(id, full_name),
          project:project_id(id, name)
        `)

      // Apply filters
      if (filters.search) {
        query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`)
      }

      if (filters.status) {
        query = query.eq('status', filters.status)
      }

      if (filters.priority) {
        query = query.eq('priority', filters.priority)
      }

      if (filters.assignee) {
        if (filters.assignee === 'me') {
          query = query.eq('assignee_id', userProfile?.id)
        } else if (filters.assignee === 'unassigned') {
          query = query.is('assignee_id', null)
        } else {
          query = query.eq('assignee_id', filters.assignee)
        }
      }

      if (filters.reporter) {
        if (filters.reporter === 'me') {
          query = query.eq('reporter_id', userProfile?.id)
        } else {
          query = query.eq('reporter_id', filters.reporter)
        }
      }

      const timeout = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Request timeout after 10 seconds')), 10000)
      )

      const { data, error } = await Promise.race([
        query.order('created_at', { ascending: false }),
        timeout
      ])

      if (error) throw error
      setBugs(data || [])
    } catch (error) {
      console.error('Error fetching bugs:', error)
      setMessage({ type: 'error', text: 'Failed to load bugs. Please check your connection or permissions.' })
      setBugs([]) // Ensure bugs is empty on error
    } finally {
      setLoading(false) // <-- always stop loading
    }
  }

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
    
    // Update URL params
    const newSearchParams = new URLSearchParams()
    Object.entries(newFilters).forEach(([k, v]) => {
      if (v) newSearchParams.set(k, v)
    })
    setSearchParams(newSearchParams)
  }

  const clearFilters = () => {
    setFilters({
      search: '',
      status: '',
      priority: '',
      assignee: '',
      reporter: ''
    })
    setSearchParams({})
  }

  const handleDeleteBug = async () => {
    if (!deleteModal.bug) return

    try {
      console.log('Attempting to delete bug:', deleteModal.bug.id)
      const { data, error } = await supabase
        .from(TABLES.BUGS)
        .delete()
        .eq('id', deleteModal.bug.id)
        .select()

      console.log('Delete response:', { data, error })

      if (error) {
        console.error('Supabase delete error:', error)
        throw error
      }

      // Check if any rows were actually deleted
      if (!data || data.length === 0) {
        console.warn('No rows were deleted - possibly due to RLS policies or item not found')
        setMessage({ type: 'warning', text: 'Bug was not found or you don\'t have permission to delete it' })
      } else {
        setMessage({ type: 'success', text: 'Bug deleted successfully' })
      }

      fetchBugs() // Refresh the list
      setDeleteModal({ isOpen: false, bug: null })
    } catch (error) {
      console.error('Error deleting bug:', error)
      setMessage({ type: 'error', text: `Failed to delete bug: ${error.message}` })
    }
  }

  if (loading) {
    return <LoadingSpinner message="Loading bugs..." />
  }

  return (
    <div>
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '24px'
      }}>
        <div>
          <h1 style={{ 
            fontSize: '28px', 
            fontWeight: '700', 
            color: '#333',
            marginBottom: '8px'
          }}>
            Bug Reports
          </h1>
          <p style={{ color: '#666' }}>
            {bugs.length} bug{bugs.length !== 1 ? 's' : ''} found
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <SyncBugStatus onSyncComplete={(result) => {
            console.log('Sync completed, refreshing bug list...')
            fetchBugs()
            if (result.updates.length > 0) {
              setMessage({ 
                type: 'success', 
                text: `Successfully synced ${result.updates.length} bug${result.updates.length !== 1 ? 's' : ''} from Freely AI` 
              })
            }
          }} />
          <Link to="/bugs/new" className="btn btn-primary">
            <Plus size={16} />
            New Bug Report
          </Link>
        </div>
      </div>

      {message.text && (
        <div className={`alert alert-${message.type}`} style={{ marginBottom: '20px' }}>
          {message.text}
        </div>
      )}

      {/* Filters */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="card-header">
          <h3 className="card-title" style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px' 
          }}>
            <Filter size={18} />
            Filters
          </h3>
        </div>
        
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          marginBottom: '16px'
        }}>
          {/* Search */}
          <div className="form-group mb-0">
            <label className="form-label">
              <Search size={14} style={{ marginRight: '4px' }} />
              Search
            </label>
            <input
              type="text"
              className="form-control"
              placeholder="Search bugs..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />
          </div>

          {/* Status */}
          <div className="form-group mb-0">
            <label className="form-label">Status</label>
            <select
              className="form-control"
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <option value="">All Statuses</option>
              {Object.values(BUG_STATUS).map(status => (
                <option key={status} value={status}>
                  {status.replace('_', ' ').toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          {/* Priority */}
          <div className="form-group mb-0">
            <label className="form-label">Priority</label>
            <select
              className="form-control"
              value={filters.priority}
              onChange={(e) => handleFilterChange('priority', e.target.value)}
            >
              <option value="">All Priorities</option>
              {Object.values(BUG_PRIORITY).map(priority => (
                <option key={priority} value={priority}>
                  {priority.toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          {/* Assignee */}
          <div className="form-group mb-0">
            <label className="form-label">Assignee</label>
            <select
              className="form-control"
              value={filters.assignee}
              onChange={(e) => handleFilterChange('assignee', e.target.value)}
            >
              <option value="">All Assignees</option>
              <option value="me">Assigned to Me</option>
              <option value="unassigned">Unassigned</option>
              {users.map(user => (
                <option key={user.id} value={user.id}>
                  {user.full_name}
                </option>
              ))}
            </select>
          </div>

          {/* Reporter */}
          <div className="form-group mb-0">
            <label className="form-label">Reporter</label>
            <select
              className="form-control"
              value={filters.reporter}
              onChange={(e) => handleFilterChange('reporter', e.target.value)}
            >
              <option value="">All Reporters</option>
              <option value="me">Reported by Me</option>
              {users.map(user => (
                <option key={user.id} value={user.id}>
                  {user.full_name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button 
          onClick={clearFilters}
          className="btn btn-secondary"
          style={{ fontSize: '14px' }}
        >
          Clear Filters
        </button>
      </div>

      {/* Bug List */}
      {bugs.length === 0 ? (
        <div className="card">
          <div style={{ 
            textAlign: 'center', 
            padding: '60px 20px',
            color: '#666'
          }}>
            <Bug size={64} style={{ opacity: 0.3, marginBottom: '16px' }} />
            <h3 style={{ marginBottom: '8px' }}>No bugs found</h3>
            <p style={{ marginBottom: '24px' }}>
              {Object.values(filters).some(f => f) 
                ? 'Try adjusting your filters or search terms.'
                : 'No bugs have been reported yet.'
              }
            </p>
            <Link to="/bugs/new" className="btn btn-primary">
              <Plus size={16} />
              Report First Bug
            </Link>
          </div>
        </div>
      ) : (
        <div className="card">
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Project</th>
                  <th>Reporter</th>
                  <th>Assignee</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bugs.map((bug) => (
                  <tr key={bug.id}>
                    <td>
                      <Link 
                        to={`/bugs/${bug.id}`}
                        style={{ 
                          color: '#333', 
                          textDecoration: 'none',
                          fontWeight: '500'
                        }}
                      >
                        {bug.title}
                      </Link>
                      {bug.description && (
                        <div style={{ 
                          color: '#666', 
                          fontSize: '12px',
                          marginTop: '4px',
                          maxWidth: '300px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          {bug.description}
                        </div>
                      )}
                      <div style={{ marginTop: '6px' }}>
                        <ZencoderStatusBadge bugId={bug.id} />
                      </div>
                    </td>
                    <td>
                      <StatusBadge status={bug.status} type="status" />
                    </td>
                    <td>
                      <StatusBadge status={bug.priority} type="priority" />
                    </td>
                    <td>{bug.project?.name || 'No Project'}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <User size={14} />
                        {bug.reporter?.full_name || 'Unknown'}
                      </div>
                    </td>
                    <td>
                      {bug.assignee ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <User size={14} />
                          {bug.assignee.full_name}
                        </div>
                      ) : (
                        <span style={{ color: '#999', fontStyle: 'italic' }}>
                          Unassigned
                        </span>
                      )}
                    </td>
                    <td className="text-muted text-small">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={14} />
                        {format(new Date(bug.created_at), 'MMM dd, yyyy')}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <Link
                          to={`/bugs/${bug.id}`}
                          className="btn btn-secondary"
                          style={{ padding: '4px 8px', fontSize: '12px' }}
                        >
                          <Eye size={12} />
                        </Link>
                        <Link
                          to={`/bugs/${bug.id}/edit`}
                          className="btn btn-primary"
                          style={{ padding: '4px 8px', fontSize: '12px' }}
                        >
                          <Edit size={12} />
                        </Link>
                        {isAdmin() && (
                          <button
                            onClick={() => setDeleteModal({ isOpen: true, bug })}
                            className="btn btn-danger"
                            style={{ padding: '4px 8px', fontSize: '12px' }}
                            title="Delete Bug"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, bug: null })}
        title="Delete Bug Report"
        size="small"
      >
        <div>
          <p>Are you sure you want to delete the bug report "{deleteModal.bug?.title}"?</p>
          <p style={{ color: '#dc3545', fontSize: '14px', marginTop: '8px' }}>
            This action cannot be undone.
          </p>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '16px' }}>
            <button
              onClick={() => setDeleteModal({ isOpen: false, bug: null })}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={handleDeleteBug}
              className="btn btn-danger"
            >
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default BugList