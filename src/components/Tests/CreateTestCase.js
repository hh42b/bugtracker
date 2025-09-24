import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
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

const CreateTestCase = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(false)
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
  }, [])

  const fetchProjects = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from(TABLES.PROJECTS)
        .select('id, name')
        .order('name')

      if (error) throw error
      setProjects(data || [])
      
      // Set default project if only one exists
      if (data && data.length === 1) {
        setFormData(prev => ({ ...prev, project_id: data[0].id }))
      }
    } catch (error) {
      console.error('Error fetching projects:', error)
      setMessage({ type: 'error', text: 'Failed to fetch projects' })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.title.trim() || !formData.test_steps.trim() || !formData.expected_result.trim()) {
      setMessage({ type: 'error', text: 'Please fill in all required fields' })
      return
    }

    try {
      setSubmitting(true)
      const { data, error } = await supabase
        .from(TABLES.TEST_CASES)
        .insert([{
          ...formData,
          created_by: user.id,
          tags: formData.tags.length > 0 ? formData.tags : null
        }])
        .select()

      if (error) throw error

      setMessage({ type: 'success', text: 'Test case created successfully' })
      setTimeout(() => {
        navigate(`/tests/cases/${data[0].id}`)
      }, 1000)
    } catch (error) {
      console.error('Error creating test case:', error)
      setMessage({ type: 'error', text: 'Failed to create test case' })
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

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddTag()
    }
  }

  if (loading) {
    return <LoadingSpinner message="Loading..." />
  }

  return (
    <div>
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '16px',
        marginBottom: '24px'
      }}>
        <button 
          onClick={() => navigate('/tests/cases')}
          className="btn btn-secondary"
          style={{ padding: '8px' }}
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 style={{ 
            fontSize: '28px', 
            fontWeight: '700', 
            color: '#333',
            marginBottom: '8px'
          }}>
            Create Test Case
          </h1>
          <p style={{ color: '#666', margin: 0 }}>
            Define a new test case for quality assurance.
          </p>
        </div>
      </div>

      {message.text && (
        <div className={`alert alert-${message.type}`} style={{ marginBottom: '20px' }}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
          {/* Main Form */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title" style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px' 
              }}>
                <FileText size={20} />
                Test Case Details
              </h2>
            </div>

            <div className="form-group">
              <label className="form-label">Title *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className="form-control"
                placeholder="Enter test case title"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="form-control"
                placeholder="Brief description of what this test case covers"
                rows="3"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Preconditions</label>
              <textarea
                value={formData.preconditions}
                onChange={(e) => setFormData(prev => ({ ...prev, preconditions: e.target.value }))}
                className="form-control"
                placeholder="Any setup or conditions required before executing this test"
                rows="3"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Test Steps *</label>
              <textarea
                value={formData.test_steps}
                onChange={(e) => setFormData(prev => ({ ...prev, test_steps: e.target.value }))}
                className="form-control"
                placeholder="Step-by-step instructions for executing this test case"
                rows="6"
                required
              />
              <small className="form-text text-muted">
                Write clear, numbered steps that anyone can follow
              </small>
            </div>

            <div className="form-group">
              <label className="form-label">Expected Result *</label>
              <textarea
                value={formData.expected_result}
                onChange={(e) => setFormData(prev => ({ ...prev, expected_result: e.target.value }))}
                className="form-control"
                placeholder="What should happen when the test is executed correctly"
                rows="4"
                required
              />
            </div>
          </div>

          {/* Sidebar */}
          <div>
            {/* Properties */}
            <div className="card" style={{ marginBottom: '24px' }}>
              <div className="card-header">
                <h3 className="card-title">Properties</h3>
              </div>

              <div className="form-group">
                <label className="form-label">
                  <Folder size={16} style={{ marginRight: '4px' }} />
                  Project
                </label>
                <select
                  value={formData.project_id}
                  onChange={(e) => setFormData(prev => ({ ...prev, project_id: e.target.value }))}
                  className="form-control"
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
                <label className="form-label">
                  <Flag size={16} style={{ marginRight: '4px' }} />
                  Priority
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value }))}
                  className="form-control"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                  className="form-control"
                >
                  <option value={TEST_STATUS.DRAFT}>Draft</option>
                  <option value={TEST_STATUS.ACTIVE}>Active</option>
                  <option value={TEST_STATUS.DEPRECATED}>Deprecated</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Feature Area</label>
                <input
                  type="text"
                  value={formData.feature_area}
                  onChange={(e) => setFormData(prev => ({ ...prev, feature_area: e.target.value }))}
                  className="form-control"
                  placeholder="e.g., Login, Dashboard, Reports"
                />
                <small className="form-text text-muted">
                  Group related test cases by feature or module
                </small>
              </div>
            </div>

            {/* Tags */}
            <div className="card">
              <div className="card-header">
                <h3 className="card-title" style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '8px' 
                }}>
                  <Tag size={16} />
                  Tags
                </h3>
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="form-control"
                    placeholder="Add tag"
                    style={{ flex: 1 }}
                  />
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="btn btn-secondary"
                    disabled={!newTag.trim()}
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              {formData.tags.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {formData.tags.map((tag, index) => (
                    <span 
                      key={index}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        backgroundColor: '#e9ecef',
                        color: '#495057',
                        fontSize: '12px',
                        padding: '4px 8px',
                        borderRadius: '4px'
                      }}
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#6c757d',
                          cursor: 'pointer',
                          padding: 0,
                          display: 'flex',
                          alignItems: 'center'
                        }}
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div style={{ 
          display: 'flex', 
          gap: '12px', 
          marginTop: '24px',
          paddingTop: '24px',
          borderTop: '1px solid #e0e0e0'
        }}>
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={submitting}
          >
            <Save size={16} />
            {submitting ? 'Creating...' : 'Create Test Case'}
          </button>
          <button 
            type="button" 
            onClick={() => navigate('/tests/cases')}
            className="btn btn-secondary"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

export default CreateTestCase