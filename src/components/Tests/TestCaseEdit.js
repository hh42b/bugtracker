import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase, TABLES, TEST_STATUS, BUG_PRIORITY } from '../../config/supabase'
import { useAuth } from '../../contexts/AuthContext'
import LoadingSpinner from '../Common/LoadingSpinner'
import {
  ArrowLeft,
  Save,
  FileText,
  Folder,
  Flag,
  Tag,
  Plus,
  X
} from 'lucide-react'

const TestCaseEdit = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    preconditions: '',
    test_steps: '',
    expected_result: '',
    priority: 'medium',
    status: TEST_STATUS.DRAFT,
    project_id: '',
    feature_area: '',
    tags: []
  })
  const [newTag, setNewTag] = useState('')

  useEffect(() => {
    fetchProjects()
    if (id) {
      fetchTestCase()
    }
  }, [id])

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

  const fetchTestCase = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from(TABLES.TEST_CASES)
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error

      setFormData({
        title: data.title || '',
        description: data.description || '',
        preconditions: data.preconditions || '',
        test_steps: data.test_steps || '',
        expected_result: data.expected_result || '',
        priority: data.priority || 'medium',
        status: data.status || TEST_STATUS.DRAFT,
        project_id: data.project_id || '',
        feature_area: data.feature_area || '',
        tags: data.tags || []
      })
    } catch (error) {
      console.error('Error fetching test case:', error)
      setMessage({ type: 'error', text: 'Failed to load test case for editing' })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.title.trim()) {
      setMessage({ type: 'error', text: 'Test case title is required' })
      return
    }

    try {
      setSubmitting(true)
      setMessage({ type: '', text: '' })

      const { error } = await supabase
        .from(TABLES.TEST_CASES)
        .update({
          title: formData.title.trim(),
          description: formData.description.trim(),
          preconditions: formData.preconditions.trim(),
          test_steps: formData.test_steps.trim(),
          expected_result: formData.expected_result.trim(),
          priority: formData.priority,
          status: formData.status,
          project_id: formData.project_id || null,
          feature_area: formData.feature_area.trim(),
          tags: formData.tags,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)

      if (error) throw error

      setMessage({ type: 'success', text: 'Test case updated successfully' })
      setTimeout(() => navigate(`/tests/cases/${id}`), 1000)
    } catch (error) {
      console.error('Error updating test case:', error)
      setMessage({ type: 'error', text: 'Failed to update test case' })
    } finally {
      setSubmitting(false)
    }
  }

  const handleAddTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }))
      setNewTag('')
    }
  }

  const handleRemoveTag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }))
  }

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  if (loading) {
    return <LoadingSpinner message="Loading test case..." />
  }

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <button
          onClick={() => navigate(`/tests/cases/${id}`)}
          className="btn btn-secondary"
          style={{ marginBottom: '16px' }}
        >
          <ArrowLeft size={16} style={{ marginRight: '8px' }} />
          Back to Test Case
        </button>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <FileText size={24} color="#007bff" />
          <h1 style={{
            fontSize: '28px',
            fontWeight: '700',
            color: '#333',
            margin: 0
          }}>
            Edit Test Case
          </h1>
        </div>
      </div>

      {message.text && (
        <div className={`alert alert-${message.type}`} style={{ marginBottom: '20px' }}>
          {message.text}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          {/* Left Column */}
          <div>
            {/* Basic Information */}
            <div className="card" style={{ marginBottom: '24px' }}>
              <div className="card-header">
                <h3 className="card-title">Basic Information</h3>
              </div>
              <div className="card-body">
                <div className="form-group" style={{ marginBottom: '16px' }}>
                  <label className="form-label">
                    Title <span style={{ color: '#dc3545' }}>*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    placeholder="Enter test case title"
                    required
                  />
                </div>

                <div className="form-group" style={{ marginBottom: '16px' }}>
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-control"
                    rows="4"
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Describe what this test case validates"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">Project</label>
                    <select
                      className="form-control"
                      value={formData.project_id}
                      onChange={(e) => handleInputChange('project_id', e.target.value)}
                    >
                      <option value="">Select Project</option>
                      {projects.map((project) => (
                        <option key={project.id} value={project.id}>
                          {project.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Feature Area</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.feature_area}
                      onChange={(e) => handleInputChange('feature_area', e.target.value)}
                      placeholder="e.g., Login, Dashboard"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Preconditions */}
            <div className="card" style={{ marginBottom: '24px' }}>
              <div className="card-header">
                <h3 className="card-title">Preconditions</h3>
              </div>
              <div className="card-body">
                <textarea
                  className="form-control"
                  rows="3"
                  value={formData.preconditions}
                  onChange={(e) => handleInputChange('preconditions', e.target.value)}
                  placeholder="List any prerequisites or setup required before running this test"
                />
              </div>
            </div>

            {/* Test Steps */}
            <div className="card" style={{ marginBottom: '24px' }}>
              <div className="card-header">
                <h3 className="card-title">Test Steps</h3>
              </div>
              <div className="card-body">
                <textarea
                  className="form-control"
                  rows="6"
                  value={formData.test_steps}
                  onChange={(e) => handleInputChange('test_steps', e.target.value)}
                  placeholder="Describe the step-by-step procedure to execute this test"
                />
              </div>
            </div>

            {/* Expected Result */}
            <div className="card" style={{ marginBottom: '24px' }}>
              <div className="card-header">
                <h3 className="card-title">Expected Result</h3>
              </div>
              <div className="card-body">
                <textarea
                  className="form-control"
                  rows="4"
                  value={formData.expected_result}
                  onChange={(e) => handleInputChange('expected_result', e.target.value)}
                  placeholder="Describe what should happen when the test is executed correctly"
                />
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div>
            {/* Properties */}
            <div className="card" style={{ marginBottom: '24px' }}>
              <div className="card-header">
                <h3 className="card-title">Properties</h3>
              </div>
              <div className="card-body">
                <div className="form-group" style={{ marginBottom: '16px' }}>
                  <label className="form-label">Status</label>
                  <select
                    className="form-control"
                    value={formData.status}
                    onChange={(e) => handleInputChange('status', e.target.value)}
                  >
                    <option value={TEST_STATUS.DRAFT}>Draft</option>
                    <option value={TEST_STATUS.ACTIVE}>Active</option>
                    <option value={TEST_STATUS.DEPRECATED}>Deprecated</option>
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: '16px' }}>
                  <label className="form-label">Priority</label>
                  <select
                    className="form-control"
                    value={formData.priority}
                    onChange={(e) => handleInputChange('priority', e.target.value)}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Tags */}
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Tags</h3>
              </div>
              <div className="card-body">
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Add a tag"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                    />
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={handleAddTag}
                      disabled={!newTag.trim()}
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  {formData.tags.length > 0 && (
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {formData.tags.map((tag, index) => (
                        <span
                          key={index}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            backgroundColor: '#e9ecef',
                            color: '#495057',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '12px'
                          }}
                        >
                          <Tag size={10} />
                          {tag}
                          <button
                            type="button"
                            onClick={() => handleRemoveTag(tag)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#6c757d',
                              cursor: 'pointer',
                              padding: '0',
                              marginLeft: '4px'
                            }}
                          >
                            <X size={10} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div style={{
          display: 'flex',
          gap: '12px',
          justifyContent: 'flex-end',
          marginTop: '24px',
          paddingTop: '24px',
          borderTop: '1px solid #dee2e6'
        }}>
          <button
            type="button"
            onClick={() => navigate(`/tests/cases/${id}`)}
            className="btn btn-secondary"
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <div className="spinner-border spinner-border-sm" style={{ marginRight: '8px' }} />
                Updating...
              </>
            ) : (
              <>
                <Save size={16} style={{ marginRight: '8px' }} />
                Update Test Case
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

export default TestCaseEdit