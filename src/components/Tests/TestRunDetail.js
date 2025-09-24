import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { supabase, TABLES } from '../../config/supabase'
import LoadingSpinner from '../Common/LoadingSpinner'
import StatusBadge from '../Common/StatusBadge'
import { 
  Play, 
  Pause, 
  CheckCircle, 
  XCircle, 
  Clock, 
  User, 
  Calendar,
  FileText,
  AlertTriangle,
  Edit,
  BarChart3
} from 'lucide-react'
import { format } from 'date-fns'

const TestRunDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { userProfile, isAdmin } = useAuth()
  const [testRun, setTestRun] = useState(null)
  const [testExecutions, setTestExecutions] = useState([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    fetchTestRunData()
  }, [id])

  const fetchTestRunData = async () => {
    try {
      setLoading(true)

      // Fetch test run details
      const { data: testRunData, error: testRunError } = await supabase
        .from(TABLES.TEST_RUNS)
        .select(`
          *,
          creator:created_by(full_name),
          assignee:assigned_to(full_name),
          project:project_id(name)
        `)
        .eq('id', id)
        .single()

      if (testRunError) throw testRunError

      // Fetch test executions
      const { data: executionsData, error: executionsError } = await supabase
        .from(TABLES.TEST_EXECUTIONS)
        .select(`
          *,
          test_case:test_case_id(title, description, priority, feature_area),
          assignee:assigned_to(full_name)
        `)
        .eq('test_run_id', id)
        .order('created_at')

      if (executionsError) throw executionsError

      setTestRun(testRunData)
      setTestExecutions(executionsData)
    } catch (error) {
      console.error('Error fetching test run:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateTestRunStatus = async (newStatus) => {
    try {
      setUpdating(true)

      const { error } = await supabase
        .from(TABLES.TEST_RUNS)
        .update({ 
          status: newStatus,
          actual_start: newStatus === 'in_progress' ? new Date().toISOString() : testRun.actual_start,
          actual_end: newStatus === 'completed' ? new Date().toISOString() : null
        })
        .eq('id', id)

      if (error) throw error

      setTestRun(prev => ({
        ...prev,
        status: newStatus,
        actual_start: newStatus === 'in_progress' ? new Date().toISOString() : prev.actual_start,
        actual_end: newStatus === 'completed' ? new Date().toISOString() : null
      }))
    } catch (error) {
      console.error('Error updating test run status:', error)
    } finally {
      setUpdating(false)
    }
  }

  const updateExecutionStatus = async (executionId, status, notes = '') => {
    try {
      const { error } = await supabase
        .from(TABLES.TEST_EXECUTIONS)
        .update({ 
          status,
          notes,
          executed_at: new Date().toISOString(),
          executed_by: userProfile.id
        })
        .eq('id', executionId)

      if (error) throw error

      // Update local state
      setTestExecutions(prev => 
        prev.map(exec => 
          exec.id === executionId 
            ? { 
                ...exec, 
                status, 
                notes,
                executed_at: new Date().toISOString(),
                executed_by: userProfile.id
              }
            : exec
        )
      )
    } catch (error) {
      console.error('Error updating execution status:', error)
    }
  }

  if (loading) {
    return <LoadingSpinner message="Loading test run..." />
  }

  if (!testRun) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <h2>Test Run Not Found</h2>
        <Link to="/tests/runs" className="btn btn-primary">
          Back to Test Runs
        </Link>
      </div>
    )
  }

  const stats = {
    total: testExecutions.length,
    pending: testExecutions.filter(e => e.status === 'pending').length,
    passed: testExecutions.filter(e => e.status === 'passed').length,
    failed: testExecutions.filter(e => e.status === 'failed').length,
    blocked: testExecutions.filter(e => e.status === 'blocked').length
  }

  const progress = stats.total > 0 ? ((stats.passed + stats.failed + stats.blocked) / stats.total) * 100 : 0

  const getStatusColor = (status) => {
    switch (status) {
      case 'passed': return '#28a745'
      case 'failed': return '#dc3545'
      case 'blocked': return '#ffc107'
      case 'pending': return '#6c757d'
      default: return '#6c757d'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'passed': return CheckCircle
      case 'failed': return XCircle
      case 'blocked': return AlertTriangle
      case 'pending': return Clock
      default: return Clock
    }
  }

  const canExecuteTests = testRun.status === 'in_progress' && 
    (isAdmin() || testRun.assigned_to === userProfile.id)

  return (
    <div>
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'flex-start',
        marginBottom: '24px'
      }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#333', marginBottom: '8px' }}>
            {testRun.name}
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', color: '#666' }}>
            <span>Project: {testRun.project?.name}</span>
            <span>•</span>
            <span>Created by: {testRun.creator?.full_name}</span>
            <span>•</span>
            <span>Assigned to: {testRun.assignee?.full_name}</span>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <StatusBadge status={testRun.status} type="test_run_status" />
          
          {(isAdmin() || testRun.assigned_to === userProfile.id) && (
            <div style={{ display: 'flex', gap: '8px' }}>
              {testRun.status === 'planned' && (
                <button 
                  className="btn btn-success btn-sm"
                  onClick={() => updateTestRunStatus('in_progress')}
                  disabled={updating}
                >
                  <Play size={14} />
                  Start
                </button>
              )}
              
              {testRun.status === 'in_progress' && (
                <>
                  <button 
                    className="btn btn-warning btn-sm"
                    onClick={() => updateTestRunStatus('paused')}
                    disabled={updating}
                  >
                    <Pause size={14} />
                    Pause
                  </button>
                  <button 
                    className="btn btn-success btn-sm"
                    onClick={() => updateTestRunStatus('completed')}
                    disabled={updating}
                  >
                    <CheckCircle size={14} />
                    Complete
                  </button>
                </>
              )}
              
              {testRun.status === 'paused' && (
                <button 
                  className="btn btn-success btn-sm"
                  onClick={() => updateTestRunStatus('in_progress')}
                  disabled={updating}
                >
                  <Play size={14} />
                  Resume
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Progress and Stats */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        marginBottom: '24px'
      }}>
        <div className="card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px' }}>
            Progress
          </h3>
          <div style={{ 
            width: '100%', 
            height: '8px', 
            backgroundColor: '#e9ecef', 
            borderRadius: '4px',
            marginBottom: '8px'
          }}>
            <div style={{ 
              width: `${progress}%`, 
              height: '100%', 
              backgroundColor: '#007bff', 
              borderRadius: '4px',
              transition: 'width 0.3s ease'
            }} />
          </div>
          <p style={{ fontSize: '14px', color: '#666', margin: 0 }}>
            {Math.round(progress)}% Complete
          </p>
        </div>

        <div className="card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px' }}>
            Test Cases
          </h3>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#007bff' }}>
            {stats.total}
          </div>
          <p style={{ fontSize: '14px', color: '#666', margin: 0 }}>
            Total test cases
          </p>
        </div>

        <div className="card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px' }}>
            Passed
          </h3>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#28a745' }}>
            {stats.passed}
          </div>
          <p style={{ fontSize: '14px', color: '#666', margin: 0 }}>
            {stats.total > 0 ? Math.round((stats.passed / stats.total) * 100) : 0}% of total
          </p>
        </div>

        <div className="card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px' }}>
            Failed
          </h3>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#dc3545' }}>
            {stats.failed}
          </div>
          <p style={{ fontSize: '14px', color: '#666', margin: 0 }}>
            {stats.total > 0 ? Math.round((stats.failed / stats.total) * 100) : 0}% of total
          </p>
        </div>
      </div>

      {/* Test Run Details */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="card-header">
          <h2 className="card-title">Test Run Information</h2>
        </div>
        <div style={{ padding: '24px' }}>
          {testRun.description && (
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
                Description
              </h4>
              <p style={{ color: '#666', margin: 0 }}>
                {testRun.description}
              </p>
            </div>
          )}

          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '20px'
          }}>
            <div>
              <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
                Created
              </h4>
              <p style={{ color: '#666', margin: 0 }}>
                {format(new Date(testRun.created_at), 'MMM dd, yyyy HH:mm')}
              </p>
            </div>

            {testRun.scheduled_start && (
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
                  Scheduled Start
                </h4>
                <p style={{ color: '#666', margin: 0 }}>
                  {format(new Date(testRun.scheduled_start), 'MMM dd, yyyy HH:mm')}
                </p>
              </div>
            )}

            {testRun.scheduled_end && (
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
                  Scheduled End
                </h4>
                <p style={{ color: '#666', margin: 0 }}>
                  {format(new Date(testRun.scheduled_end), 'MMM dd, yyyy HH:mm')}
                </p>
              </div>
            )}

            {testRun.actual_start && (
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
                  Actual Start
                </h4>
                <p style={{ color: '#666', margin: 0 }}>
                  {format(new Date(testRun.actual_start), 'MMM dd, yyyy HH:mm')}
                </p>
              </div>
            )}

            {testRun.actual_end && (
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
                  Actual End
                </h4>
                <p style={{ color: '#666', margin: 0 }}>
                  {format(new Date(testRun.actual_end), 'MMM dd, yyyy HH:mm')}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Test Executions */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Test Case Executions</h2>
        </div>
        
        {testExecutions.length === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '40px',
            color: '#666'
          }}>
            <FileText size={48} style={{ opacity: 0.3, marginBottom: '16px' }} />
            <p>No test cases in this test run.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Test Case</th>
                  <th>Priority</th>
                  <th>Feature Area</th>
                  <th>Status</th>
                  <th>Executed By</th>
                  <th>Executed At</th>
                  <th>Notes</th>
                  {canExecuteTests && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {testExecutions.map((execution) => {
                  const StatusIcon = getStatusIcon(execution.status)
                  
                  return (
                    <tr key={execution.id}>
                      <td>
                        <div>
                          <div style={{ fontWeight: '500', marginBottom: '4px' }}>
                            {execution.test_case?.title}
                          </div>
                          {execution.test_case?.description && (
                            <div style={{ fontSize: '12px', color: '#666' }}>
                              {execution.test_case.description.substring(0, 100)}
                              {execution.test_case.description.length > 100 && '...'}
                            </div>
                          )}
                        </div>
                      </td>
                      <td>
                        <StatusBadge status={execution.test_case?.priority} type="priority" />
                      </td>
                      <td>{execution.test_case?.feature_area || '-'}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <StatusIcon 
                            size={16} 
                            color={getStatusColor(execution.status)}
                          />
                          <span style={{ 
                            color: getStatusColor(execution.status),
                            fontWeight: '500',
                            textTransform: 'capitalize'
                          }}>
                            {execution.status}
                          </span>
                        </div>
                      </td>
                      <td>
                        {execution.executed_by ? (
                          <span>{execution.assignee?.full_name}</span>
                        ) : (
                          <span style={{ color: '#666' }}>-</span>
                        )}
                      </td>
                      <td>
                        {execution.executed_at ? (
                          <span className="text-muted text-small">
                            {format(new Date(execution.executed_at), 'MMM dd, HH:mm')}
                          </span>
                        ) : (
                          <span style={{ color: '#666' }}>-</span>
                        )}
                      </td>
                      <td>
                        {execution.notes ? (
                          <span style={{ fontSize: '12px' }}>
                            {execution.notes.substring(0, 50)}
                            {execution.notes.length > 50 && '...'}
                          </span>
                        ) : (
                          <span style={{ color: '#666' }}>-</span>
                        )}
                      </td>
                      {canExecuteTests && (
                        <td>
                          <div style={{ display: 'flex', gap: '4px' }}>
                            <button
                              className="btn btn-success btn-sm"
                              onClick={() => {
                                const notes = prompt('Add notes (optional):')
                                if (notes !== null) {
                                  updateExecutionStatus(execution.id, 'passed', notes)
                                }
                              }}
                              title="Mark as Passed"
                            >
                              <CheckCircle size={12} />
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => {
                                const notes = prompt('Add failure notes:')
                                if (notes !== null) {
                                  updateExecutionStatus(execution.id, 'failed', notes)
                                }
                              }}
                              title="Mark as Failed"
                            >
                              <XCircle size={12} />
                            </button>
                            <button
                              className="btn btn-warning btn-sm"
                              onClick={() => {
                                const notes = prompt('Add blocked reason:')
                                if (notes !== null) {
                                  updateExecutionStatus(execution.id, 'blocked', notes)
                                }
                              }}
                              title="Mark as Blocked"
                            >
                              <AlertTriangle size={12} />
                            </button>
                          </div>
                        </td>
                      )}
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

export default TestRunDetail