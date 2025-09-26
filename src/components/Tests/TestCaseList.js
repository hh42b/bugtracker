import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase, TABLES, TEST_STATUS, BUG_PRIORITY } from '../../config/supabase'
import { useAuth } from '../../contexts/AuthContext'
import LoadingSpinner from '../Common/LoadingSpinner'
import StatusBadge from '../Common/StatusBadge'
import Modal from '../Common/Modal'
import { 
  Plus, 
  Search, 
  Filter, 
  FileText, 
  Calendar,
  User,
  Flag,
  Tag,
  Eye,
  Edit,
  Trash2,
  Play
} from 'lucide-react'
import { format } from 'date-fns'

const TestCaseList = () => {
  const { user, userProfile, isAdmin } = useAuth()
  const [testCases, setTestCases] = useState([])
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState({
    project: '',
    status: '',
    priority: '',
    feature_area: ''
  })
  const [message, setMessage] = useState({ type: '', text: '' })
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, testCase: null })

  useEffect(() => {
    fetchTestCases()
    fetchProjects()
  }, [])

  const fetchTestCases = async () => {
    try {
      setLoading(true)
      const timeout = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Request timeout after 10 seconds')), 10000)
      )

      const { data, error } = await Promise.race([
        supabase
          .from(TABLES.TEST_CASES)
          .select(`
            *,
            project:project_id(name),
            creator:created_by(full_name)
          `)
          .order('created_at', { ascending: false }),
        timeout
      ])

      if (error) throw error
      setTestCases(data || [])
    } catch (error) {
      console.error('Error fetching test cases:', error)
      setMessage({ type: 'error', text: 'Failed to fetch test cases. Please check your connection or permissions.' })
      setTestCases([]) // Ensure empty on error
    } finally {
      setLoading(false)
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

  const handleDeleteTestCase = async () => {
    if (!deleteModal.testCase) return

    try {
      console.log('Attempting to delete test case:', deleteModal.testCase.id)
      const { data, error } = await supabase
        .from(TABLES.TEST_CASES)
        .delete()
        .eq('id', deleteModal.testCase.id)
        .select()

      console.log('Delete response:', { data, error })

      if (error) {
        console.error('Supabase delete error:', error)
        throw error
      }

      // Check if any rows were actually deleted
      if (!data || data.length === 0) {
        console.warn('No rows were deleted - possibly due to RLS policies or item not found')
        setMessage({ type: 'warning', text: 'Test case was not found or you don\'t have permission to delete it' })
      } else {
        setMessage({ type: 'success', text: 'Test case deleted successfully' })
      }

      fetchTestCases() // Refresh the list
      setDeleteModal({ isOpen: false, testCase: null })
    } catch (error) {
      console.error('Error deleting test case:', error)
      setMessage({ type: 'error', text: `Failed to delete test case: ${error.message}` })
    }
  }

  const filteredTestCases = testCases.filter(testCase => {
    const matchesSearch = 
      testCase.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (testCase.description && testCase.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (testCase.feature_area && testCase.feature_area.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchesProject = !filters.project || testCase.project_id === filters.project
    const matchesStatus = !filters.status || testCase.status === filters.status
    const matchesPriority = !filters.priority || testCase.priority === filters.priority
    const matchesFeatureArea = !filters.feature_area || 
      (testCase.feature_area && testCase.feature_area.toLowerCase().includes(filters.feature_area.toLowerCase()))

    return matchesSearch && matchesProject && matchesStatus && matchesPriority && matchesFeatureArea
  })

  const getStatusColor = (status) => {
    switch (status) {
      case TEST_STATUS.ACTIVE: return '#28a745'
      case TEST_STATUS.DRAFT: return '#ffc107'
      case TEST_STATUS.DEPRECATED: return '#6c757d'
      default: return '#6c757d'
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return '#dc3545'
      case 'high': return '#fd7e14'
      case 'medium': return '#ffc107'
      case 'low': return '#28a745'
      default: return '#6c757d'
    }
  }

  if (loading) {
    return <LoadingSpinner message="Loading test cases..." />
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
            Test Cases
          </h1>
          <p style={{ color: '#666' }}>
            Manage and organize your test cases for quality assurance.
          </p>
        </div>
        <Link to="/tests/cases/new" className="btn btn-primary">
          <Plus size={16} />
          New Test Case
        </Link>
      </div>

      {message.text && (
        <div className={`alert alert-${message.type}`} style={{ marginBottom: '20px' }}>
          {message.text}
        </div>
      )}

      {/* Search and Filters */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', gap: '16px', alignItems: 'end' }}>
          {/* Search */}
          <div>
            <label className="form-label">Search</label>
            <div style={{ position: 'relative' }}>
              <Search 
                size={16} 
                style={{ 
                  position: 'absolute', 
                  left: '12px', 
                  top: '50%', 
                  transform: 'translateY(-50%)',
                  color: '#666'
                }} 
              />
              <input
                type="text"
                placeholder="Search test cases..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-control"
                style={{ paddingLeft: '40px' }}
              />
            </div>
          </div>

          {/* Project Filter */}
          <div>
            <label className="form-label">Project</label>
            <select
              value={filters.project}
              onChange={(e) => setFilters(prev => ({ ...prev, project: e.target.value }))}
              className="form-control"
            >
              <option value="">All Projects</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="form-label">Status</label>
            <select
              value={filters.status}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
              className="form-control"
            >
              <option value="">All Status</option>
              <option value={TEST_STATUS.ACTIVE}>Active</option>
              <option value={TEST_STATUS.DRAFT}>Draft</option>
              <option value={TEST_STATUS.DEPRECATED}>Deprecated</option>
            </select>
          </div>

          {/* Priority Filter */}
          <div>
            <label className="form-label">Priority</label>
            <select
              value={filters.priority}
              onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value }))}
              className="form-control"
            >
              <option value="">All Priorities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          {/* Feature Area Filter */}
          <div>
            <label className="form-label">Feature Area</label>
            <input
              type="text"
              placeholder="Filter by feature..."
              value={filters.feature_area}
              onChange={(e) => setFilters(prev => ({ ...prev, feature_area: e.target.value }))}
              className="form-control"
            />
          </div>
        </div>

        {/* Clear Filters */}
        {(filters.project || filters.status || filters.priority || filters.feature_area || searchTerm) && (
          <div style={{ marginTop: '16px' }}>
            <button
              onClick={() => {
                setFilters({ project: '', status: '', priority: '', feature_area: '' })
                setSearchTerm('')
              }}
              className="btn btn-secondary"
              style={{ fontSize: '12px', padding: '4px 8px' }}
            >
              <Filter size={12} />
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {/* Test Cases List */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title" style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px' 
          }}>
            <FileText size={20} />
            Test Cases ({filteredTestCases.length})
          </h2>
        </div>

        {filteredTestCases.length === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '40px',
            color: '#666'
          }}>
            <FileText size={48} style={{ opacity: 0.3, marginBottom: '16px' }} />
            <p>No test cases found.</p>
            <Link to="/tests/cases/new" className="btn btn-primary" style={{ marginTop: '16px' }}>
              <Plus size={16} />
              Create First Test Case
            </Link>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Test Case</th>
                  <th>Project</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Feature Area</th>
                  <th>Executions</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTestCases.map((testCase) => (
                  <tr key={testCase.id}>
                    <td>
                      <div>
                        <div style={{ 
                          fontWeight: '500', 
                          marginBottom: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}>
                          <FileText size={16} color="#007bff" />
                          <Link 
                            to={`/tests/cases/${testCase.id}`}
                            style={{ textDecoration: 'none', color: 'inherit' }}
                          >
                            {testCase.title}
                          </Link>
                        </div>
                        {testCase.description && (
                          <div style={{ 
                            fontSize: '12px', 
                            color: '#666',
                            maxWidth: '300px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}>
                            {testCase.description}
                          </div>
                        )}
                        {testCase.tags && testCase.tags.length > 0 && (
                          <div style={{ marginTop: '4px' }}>
                            {testCase.tags.slice(0, 3).map((tag, index) => (
                              <span 
                                key={index}
                                style={{
                                  display: 'inline-block',
                                  backgroundColor: '#e9ecef',
                                  color: '#495057',
                                  fontSize: '10px',
                                  padding: '2px 6px',
                                  borderRadius: '3px',
                                  marginRight: '4px'
                                }}
                              >
                                <Tag size={8} style={{ marginRight: '2px' }} />
                                {tag}
                              </span>
                            ))}
                            {testCase.tags.length > 3 && (
                              <span style={{ fontSize: '10px', color: '#666' }}>
                                +{testCase.tags.length - 3} more
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                    <td>{testCase.project?.name || 'No Project'}</td>
                    <td>
                      <span 
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '4px 8px',
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontWeight: '500',
                          backgroundColor: getStatusColor(testCase.status) + '20',
                          color: getStatusColor(testCase.status)
                        }}
                      >
                        {testCase.status.charAt(0).toUpperCase() + testCase.status.slice(1)}
                      </span>
                    </td>
                    <td>
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '4px',
                        color: getPriorityColor(testCase.priority)
                      }}>
                        <Flag size={14} />
                        <span style={{ textTransform: 'capitalize' }}>{testCase.priority}</span>
                      </div>
                    </td>
                    <td>
                      {testCase.feature_area && (
                        <span style={{
                          backgroundColor: '#f8f9fa',
                          color: '#495057',
                          fontSize: '12px',
                          padding: '2px 6px',
                          borderRadius: '3px'
                        }}>
                          {testCase.feature_area}
                        </span>
                      )}
                    </td>
                    <td>
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '4px',
                        color: '#666'
                      }}>
                        <Play size={12} />
                        {testCase.execution_count?.[0]?.count || 0}
                      </div>
                    </td>
                    <td className="text-muted text-small">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={12} />
                        {format(new Date(testCase.created_at), 'MMM dd, yyyy')}
                      </div>
                      <div style={{ 
                        fontSize: '10px', 
                        color: '#999',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        marginTop: '2px'
                      }}>
                        <User size={10} />
                        {testCase.creator?.full_name}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <Link
                          to={`/tests/cases/${testCase.id}`}
                          className="btn btn-secondary"
                          style={{ padding: '4px 8px', fontSize: '12px' }}
                        >
                          <Eye size={12} />
                        </Link>
                        <Link
                          to={`/tests/cases/${testCase.id}/edit`}
                          className="btn btn-primary"
                          style={{ padding: '4px 8px', fontSize: '12px' }}
                        >
                          <Edit size={12} />
                        </Link>
                        <Link
                          to={`/tests/runs/new?testCase=${testCase.id}`}
                          className="btn btn-success"
                          style={{ padding: '4px 8px', fontSize: '12px' }}
                          title="Execute Test"
                        >
                          <Play size={12} />
                        </Link>
                        {(isAdmin() || testCase.created_by === userProfile?.id) && (
                          <button
                            onClick={() => setDeleteModal({ isOpen: true, testCase })}
                            className="btn btn-danger"
                            style={{ padding: '4px 8px', fontSize: '12px' }}
                            title="Delete Test Case"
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
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, testCase: null })}
        title="Delete Test Case"
        size="small"
      >
        <div>
          <p>Are you sure you want to delete the test case "{deleteModal.testCase?.title}"?</p>
          <p style={{ color: '#dc3545', fontSize: '14px', marginTop: '8px' }}>
            This action cannot be undone.
          </p>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '16px' }}>
            <button
              onClick={() => setDeleteModal({ isOpen: false, testCase: null })}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={handleDeleteTestCase}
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

export default TestCaseList