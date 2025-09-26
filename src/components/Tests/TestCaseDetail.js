import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase, TABLES, TEST_STATUS } from '../../config/supabase'
import { useAuth } from '../../contexts/AuthContext'
import LoadingSpinner from '../Common/LoadingSpinner'
import StatusBadge from '../Common/StatusBadge'
import Modal from '../Common/Modal'
import {
  ArrowLeft,
  Edit,
  Trash2,
  FileText,
  Calendar,
  Clock,
  User,
  Tag,
  Play,
  Eye,
  Plus,
  Flag
} from 'lucide-react'
import { format } from 'date-fns'

const TestCaseDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { userProfile } = useAuth()
  const [testCase, setTestCase] = useState(null)
  const [executions, setExecutions] = useState([])
  const [loading, setLoading] = useState(true)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  useEffect(() => {
    if (id) {
      fetchTestCase()
      fetchExecutions()
    }
  }, [id])

  const fetchTestCase = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from(TABLES.TEST_CASES)
        .select(`
          *,
          project:project_id(name),
          creator:created_by(full_name)
        `)
        .eq('id', id)
        .single()

      if (error) throw error
      setTestCase(data)
    } catch (error) {
      console.error('Error fetching test case:', error)
      setMessage({ type: 'error', text: 'Failed to load test case' })
    } finally {
      setLoading(false)
    }
  }

  const fetchExecutions = async () => {
    try {
      const { data, error } = await supabase
        .from(TABLES.TEST_EXECUTIONS)
        .select(`
          *,
          test_run:test_run_id(title, status),
          executed_by:executed_by(full_name)
        `)
        .eq('test_case_id', id)
        .order('executed_at', { ascending: false })

      if (error) throw error
      setExecutions(data || [])
    } catch (error) {
      console.error('Error fetching executions:', error)
    }
  }

  const handleDelete = async () => {
    try {
      const { error } = await supabase
        .from(TABLES.TEST_CASES)
        .delete()
        .eq('id', id)

      if (error) throw error

      setMessage({ type: 'success', text: 'Test case deleted successfully' })
      setTimeout(() => navigate('/tests/cases'), 1000)
    } catch (error) {
      console.error('Error deleting test case:', error)
      setMessage({ type: 'error', text: 'Failed to delete test case' })
    } finally {
      setIsDeleteModalOpen(false)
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
    return <LoadingSpinner message="Loading test case..." />
  }

  if (!testCase) {
    return (
      <div className="text-center" style={{ padding: '60px 20px' }}>
        <FileText size={64} style={{ opacity: 0.3, marginBottom: '16px' }} />
        <h3>Test case not found</h3>
        <p>The test case you're looking for doesn't exist or has been deleted.</p>
        <Link to="/tests/cases" className="btn btn-primary" style={{ marginTop: '16px' }}>
          Back to Test Cases
        </Link>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <button
          onClick={() => navigate('/tests/cases')}
          className="btn btn-secondary"
          style={{ marginBottom: '16px' }}
        >
          <ArrowLeft size={16} style={{ marginRight: '8px' }} />
          Back to Test Cases
        </button>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div style={{ flex: 1 }}>
            <h1 style={{
              fontSize: '28px',
              fontWeight: '700',
              color: '#333',
              marginBottom: '8px'
            }}>
              {testCase.title}
            </h1>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px 8px',
                borderRadius: '4px',
                fontSize: '12px',
                fontWeight: '500',
                backgroundColor: testCase.status === TEST_STATUS.ACTIVE ? '#28a74520' :
                               testCase.status === TEST_STATUS.DRAFT ? '#ffc10720' : '#6c757d20',
                color: testCase.status === TEST_STATUS.ACTIVE ? '#28a745' :
                       testCase.status === TEST_STATUS.DRAFT ? '#ffc107' : '#6c757d'
              }}>
                {testCase.status.charAt(0).toUpperCase() + testCase.status.slice(1)}
              </span>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                color: getPriorityColor(testCase.priority)
              }}>
                <Flag size={14} />
                <span style={{ textTransform: 'capitalize' }}>{testCase.priority}</span>
              </div>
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
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <Link
              to={`/tests/cases/${id}/edit`}
              className="btn btn-primary"
            >
              <Edit size={16} style={{ marginRight: '8px' }} />
              Edit
            </Link>
            <Link
              to={`/tests/runs/new?testCase=${id}`}
              className="btn btn-success"
            >
              <Play size={16} style={{ marginRight: '8px' }} />
              Execute
            </Link>
            <button
              onClick={() => setIsDeleteModalOpen(true)}
              className="btn btn-danger"
            >
              <Trash2 size={16} style={{ marginRight: '8px' }} />
              Delete
            </button>
          </div>
        </div>
      </div>

      {message.text && (
        <div className={`alert alert-${message.type}`} style={{ marginBottom: '20px' }}>
          {message.text}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        {/* Main Content */}
        <div>
          {/* Description */}
          <div className="card" style={{ marginBottom: '24px' }}>
            <div className="card-header">
              <h3 className="card-title">Description</h3>
            </div>
            <div className="card-body">
              {testCase.description ? (
                <div style={{ whiteSpace: 'pre-wrap' }}>{testCase.description}</div>
              ) : (
                <p style={{ color: '#666', fontStyle: 'italic' }}>No description provided</p>
              )}
            </div>
          </div>

          {/* Steps */}
          {testCase.steps && (
            <div className="card" style={{ marginBottom: '24px' }}>
              <div className="card-header">
                <h3 className="card-title">Test Steps</h3>
              </div>
              <div className="card-body">
                <div style={{ whiteSpace: 'pre-wrap' }}>{testCase.steps}</div>
              </div>
            </div>
          )}

          {/* Expected Result */}
          {testCase.expected_result && (
            <div className="card" style={{ marginBottom: '24px' }}>
              <div className="card-header">
                <h3 className="card-title">Expected Result</h3>
              </div>
              <div className="card-body">
                <div style={{ whiteSpace: 'pre-wrap' }}>{testCase.expected_result}</div>
              </div>
            </div>
          )}

          {/* Tags */}
          {testCase.tags && testCase.tags.length > 0 && (
            <div className="card" style={{ marginBottom: '24px' }}>
              <div className="card-header">
                <h3 className="card-title">Tags</h3>
              </div>
              <div className="card-body">
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {testCase.tags.map((tag, index) => (
                    <span
                      key={index}
                      style={{
                        display: 'inline-block',
                        backgroundColor: '#e9ecef',
                        color: '#495057',
                        fontSize: '12px',
                        padding: '4px 8px',
                        borderRadius: '4px'
                      }}
                    >
                      <Tag size={10} style={{ marginRight: '4px' }} />
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Recent Executions */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Play size={18} />
                Recent Executions ({executions.length})
              </h3>
            </div>
            <div className="card-body">
              {executions.length === 0 ? (
                <p style={{ color: '#666', fontStyle: 'italic' }}>No executions yet</p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Test Run</th>
                        <th>Result</th>
                        <th>Executed By</th>
                        <th>Executed At</th>
                        <th>Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {executions.slice(0, 10).map((execution) => (
                        <tr key={execution.id}>
                          <td>
                            <Link to={`/tests/runs/${execution.test_run_id}`} style={{ color: '#007bff' }}>
                              {execution.test_run?.title || 'Unknown Run'}
                            </Link>
                          </td>
                          <td>
                            <StatusBadge status={execution.result} type="execution" />
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <User size={14} />
                              {execution.executed_by?.full_name || 'Unknown'}
                            </div>
                          </td>
                          <td className="text-muted text-small">
                            {format(new Date(execution.executed_at), 'MMM dd, yyyy HH:mm')}
                          </td>
                          <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {execution.notes || '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div>
          {/* Details */}
          <div className="card" style={{ marginBottom: '24px' }}>
            <div className="card-header">
              <h4 className="card-title">Details</h4>
            </div>
            <div className="card-body">
              <div style={{ display: 'grid', gap: '12px' }}>
                <div>
                  <label style={{ fontWeight: '500', fontSize: '12px', color: '#666', textTransform: 'uppercase' }}>
                    Project
                  </label>
                  <p>{testCase.project?.name || 'No Project'}</p>
                </div>
                <div>
                  <label style={{ fontWeight: '500', fontSize: '12px', color: '#666', textTransform: 'uppercase' }}>
                    Created By
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <User size={14} />
                    <p>{testCase.creator?.full_name || 'Unknown'}</p>
                  </div>
                </div>
                <div>
                  <label style={{ fontWeight: '500', fontSize: '12px', color: '#666', textTransform: 'uppercase' }}>
                    Created At
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Calendar size={14} />
                    <p>{format(new Date(testCase.created_at), 'MMM dd, yyyy HH:mm')}</p>
                  </div>
                </div>
                <div>
                  <label style={{ fontWeight: '500', fontSize: '12px', color: '#666', textTransform: 'uppercase' }}>
                    Last Updated
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Clock size={14} />
                    <p>{format(new Date(testCase.updated_at || testCase.created_at), 'MMM dd, yyyy HH:mm')}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Test Case"
        size="small"
      >
        <div>
          <p>Are you sure you want to delete the test case "{testCase.title}"?</p>
          <p style={{ color: '#dc3545', fontSize: '14px', marginTop: '8px' }}>
            This action cannot be undone.
          </p>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '16px' }}>
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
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

export default TestCaseDetail