import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase, TABLES, TEST_RUN_STATUS } from '../../config/supabase'
import { useAuth } from '../../contexts/AuthContext'
import LoadingSpinner from '../Common/LoadingSpinner'
import { 
  Plus, 
  Search, 
  Filter, 
  Play, 
  Calendar,
  User,
  Clock,
  CheckCircle,
  XCircle,
  Pause,
  Eye,
  Edit,
  Trash2
} from 'lucide-react'
import { format } from 'date-fns'

const TestRunList = () => {
  const { user } = useAuth()
  const [testRuns, setTestRuns] = useState([])
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState({
    project: '',
    status: '',
    assigned_to: ''
  })
  const [message, setMessage] = useState({ type: '', text: '' })

  useEffect(() => {
    fetchTestRuns()
    fetchProjects()
  }, [])

  const fetchTestRuns = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from(TABLES.TEST_RUNS)
        .select(`
          *,
          project:project_id(name),
          creator:created_by(full_name),
          assignee:assigned_to(full_name),
          execution_stats:test_executions(status)
        `)
        .order('created_at', { ascending: false })

      if (error) throw error
      setTestRuns(data || [])
    } catch (error) {
      console.error('Error fetching test runs:', error)
      setMessage({ type: 'error', text: 'Failed to fetch test runs' })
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

  const filteredTestRuns = testRuns.filter(testRun => {
    const matchesSearch = 
      testRun.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (testRun.description && testRun.description.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchesProject = !filters.project || testRun.project_id === filters.project
    const matchesStatus = !filters.status || testRun.status === filters.status
    const matchesAssignee = !filters.assigned_to || testRun.assigned_to === filters.assigned_to

    return matchesSearch && matchesProject && matchesStatus && matchesAssignee
  })

  const getStatusIcon = (status) => {
    switch (status) {
      case TEST_RUN_STATUS.PLANNED: return <Clock size={14} />
      case TEST_RUN_STATUS.IN_PROGRESS: return <Play size={14} />
      case TEST_RUN_STATUS.COMPLETED: return <CheckCircle size={14} />
      case TEST_RUN_STATUS.CANCELLED: return <XCircle size={14} />
      default: return <Pause size={14} />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case TEST_RUN_STATUS.PLANNED: return '#6c757d'
      case TEST_RUN_STATUS.IN_PROGRESS: return '#007bff'
      case TEST_RUN_STATUS.COMPLETED: return '#28a745'
      case TEST_RUN_STATUS.CANCELLED: return '#dc3545'
      default: return '#6c757d'
    }
  }

  const calculateExecutionStats = (executions) => {
    if (!executions || executions.length === 0) {
      return { total: 0, passed: 0, failed: 0, notRun: 0, blocked: 0, skipped: 0 }
    }

    const stats = executions.reduce((acc, exec) => {
      acc.total++
      switch (exec.status) {
        case 'passed': acc.passed++; break
        case 'failed': acc.failed++; break
        case 'blocked': acc.blocked++; break
        case 'skipped': acc.skipped++; break
        default: acc.notRun++; break
      }
      return acc
    }, { total: 0, passed: 0, failed: 0, notRun: 0, blocked: 0, skipped: 0 })

    return stats
  }

  if (loading) {
    return <LoadingSpinner message="Loading test runs..." />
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
            Test Runs
          </h1>
          <p style={{ color: '#666' }}>
            Organize and execute test cases in planned test runs.
          </p>
        </div>
        <Link to="/tests/runs/new" className="btn btn-primary">
          <Plus size={16} />
          New Test Run
        </Link>
      </div>

      {message.text && (
        <div className={`alert alert-${message.type}`} style={{ marginBottom: '20px' }}>
          {message.text}
        </div>
      )}

      {/* Search and Filters */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '16px', alignItems: 'end' }}>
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
                placeholder="Search test runs..."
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
              <option value={TEST_RUN_STATUS.PLANNED}>Planned</option>
              <option value={TEST_RUN_STATUS.IN_PROGRESS}>In Progress</option>
              <option value={TEST_RUN_STATUS.COMPLETED}>Completed</option>
              <option value={TEST_RUN_STATUS.CANCELLED}>Cancelled</option>
            </select>
          </div>

          {/* Clear Filters */}
          <div>
            {(filters.project || filters.status || searchTerm) && (
              <button
                onClick={() => {
                  setFilters({ project: '', status: '', assigned_to: '' })
                  setSearchTerm('')
                }}
                className="btn btn-secondary"
                style={{ fontSize: '12px', padding: '4px 8px' }}
              >
                <Filter size={12} />
                Clear Filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Test Runs List */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title" style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px' 
          }}>
            <Play size={20} />
            Test Runs ({filteredTestRuns.length})
          </h2>
        </div>

        {filteredTestRuns.length === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '40px',
            color: '#666'
          }}>
            <Play size={48} style={{ opacity: 0.3, marginBottom: '16px' }} />
            <p>No test runs found.</p>
            <Link to="/tests/runs/new" className="btn btn-primary" style={{ marginTop: '16px' }}>
              <Plus size={16} />
              Create First Test Run
            </Link>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Test Run</th>
                  <th>Project</th>
                  <th>Status</th>
                  <th>Progress</th>
                  <th>Assigned To</th>
                  <th>Schedule</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTestRuns.map((testRun) => {
                  const stats = calculateExecutionStats(testRun.execution_stats)
                  const progressPercent = stats.total > 0 ? 
                    Math.round(((stats.passed + stats.failed + stats.blocked + stats.skipped) / stats.total) * 100) : 0

                  return (
                    <tr key={testRun.id}>
                      <td>
                        <div>
                          <div style={{ 
                            fontWeight: '500', 
                            marginBottom: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                          }}>
                            <Play size={16} color="#007bff" />
                            <Link 
                              to={`/tests/runs/${testRun.id}`}
                              style={{ textDecoration: 'none', color: 'inherit' }}
                            >
                              {testRun.name}
                            </Link>
                          </div>
                          {testRun.description && (
                            <div style={{ 
                              fontSize: '12px', 
                              color: '#666',
                              maxWidth: '300px',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}>
                              {testRun.description}
                            </div>
                          )}
                        </div>
                      </td>
                      <td>{testRun.project?.name || 'No Project'}</td>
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
                            backgroundColor: getStatusColor(testRun.status) + '20',
                            color: getStatusColor(testRun.status)
                          }}
                        >
                          {getStatusIcon(testRun.status)}
                          {testRun.status.replace('_', ' ').charAt(0).toUpperCase() + testRun.status.replace('_', ' ').slice(1)}
                        </span>
                      </td>
                      <td>
                        <div style={{ minWidth: '120px' }}>
                          <div style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between',
                            fontSize: '12px',
                            marginBottom: '4px'
                          }}>
                            <span>{progressPercent}% Complete</span>
                            <span>{stats.total} tests</span>
                          </div>
                          <div style={{
                            width: '100%',
                            height: '6px',
                            backgroundColor: '#e9ecef',
                            borderRadius: '3px',
                            overflow: 'hidden'
                          }}>
                            <div 
                              style={{
                                width: `${progressPercent}%`,
                                height: '100%',
                                backgroundColor: stats.failed > 0 ? '#dc3545' : '#28a745',
                                transition: 'width 0.3s ease'
                              }}
                            />
                          </div>
                          {stats.total > 0 && (
                            <div style={{ 
                              fontSize: '10px', 
                              color: '#666',
                              marginTop: '2px',
                              display: 'flex',
                              gap: '8px'
                            }}>
                              {stats.passed > 0 && <span style={{ color: '#28a745' }}>✓{stats.passed}</span>}
                              {stats.failed > 0 && <span style={{ color: '#dc3545' }}>✗{stats.failed}</span>}
                              {stats.blocked > 0 && <span style={{ color: '#ffc107' }}>⚠{stats.blocked}</span>}
                              {stats.skipped > 0 && <span style={{ color: '#6c757d' }}>⊘{stats.skipped}</span>}
                            </div>
                          )}
                        </div>
                      </td>
                      <td>
                        {testRun.assignee ? (
                          <div style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '4px'
                          }}>
                            <User size={12} />
                            {testRun.assignee.full_name}
                          </div>
                        ) : (
                          <span style={{ color: '#999', fontSize: '12px' }}>Unassigned</span>
                        )}
                      </td>
                      <td>
                        <div style={{ fontSize: '12px' }}>
                          {testRun.planned_start_date && (
                            <div style={{ 
                              display: 'flex', 
                              alignItems: 'center', 
                              gap: '4px',
                              marginBottom: '2px'
                            }}>
                              <Calendar size={10} />
                              Start: {format(new Date(testRun.planned_start_date), 'MMM dd')}
                            </div>
                          )}
                          {testRun.planned_end_date && (
                            <div style={{ 
                              display: 'flex', 
                              alignItems: 'center', 
                              gap: '4px',
                              color: new Date(testRun.planned_end_date) < new Date() ? '#dc3545' : '#666'
                            }}>
                              <Calendar size={10} />
                              End: {format(new Date(testRun.planned_end_date), 'MMM dd')}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="text-muted text-small">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Calendar size={12} />
                          {format(new Date(testRun.created_at), 'MMM dd, yyyy')}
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
                          {testRun.creator?.full_name}
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <Link
                            to={`/tests/runs/${testRun.id}`}
                            className="btn btn-secondary"
                            style={{ padding: '4px 8px', fontSize: '12px' }}
                          >
                            <Eye size={12} />
                          </Link>
                          <Link
                            to={`/tests/runs/${testRun.id}/edit`}
                            className="btn btn-primary"
                            style={{ padding: '4px 8px', fontSize: '12px' }}
                          >
                            <Edit size={12} />
                          </Link>
                          {testRun.status === TEST_RUN_STATUS.PLANNED && (
                            <Link
                              to={`/tests/runs/${testRun.id}/execute`}
                              className="btn btn-success"
                              style={{ padding: '4px 8px', fontSize: '12px' }}
                              title="Start Execution"
                            >
                              <Play size={12} />
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default TestRunList