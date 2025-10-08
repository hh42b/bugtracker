import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { supabase, TABLES, BUG_PRIORITY, BUG_SEVERITY } from '../../config/supabase'
import LoadingSpinner from '../Common/LoadingSpinner'
import { sendBugToFreely } from '../../utils/freelyIntegration'
import { 
  Bug, 
  Save, 
  ArrowLeft,
  AlertTriangle,
  User,
  Folder
} from 'lucide-react'

const CreateBug = () => {
  const { userProfile } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [projects, setProjects] = useState([])
  const [users, setUsers] = useState([])
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    severity: 'minor',
    project_id: '',
    assignee_id: '',
    steps_to_reproduce: '',
    expected_behavior: '',
    actual_behavior: '',
    environment_info: '',
    browser_info: '',
    file_path: ''
  })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    fetchProjects()
    fetchUsers()
  }, [])

  const fetchProjects = async () => {
    try {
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
    }
  }

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from(TABLES.USERS)
        .select('id, full_name, role')
        .order('full_name')

      if (error) throw error
      setUsers(data || [])
    } catch (error) {
      console.error('Error fetching users:', error)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required'
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required'
    }

    if (!formData.project_id) {
      newErrors.project_id = 'Project is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setLoading(true)
    
    try {
      const bugData = {
        ...formData,
        reporter_id: userProfile.id,
        assignee_id: formData.assignee_id || null
      }

      const { data, error } = await supabase
        .from(TABLES.BUGS)
        .insert([bugData])
        .select()
        .single()

      if (error) throw error

      // 🤖 Send bug to Freely AI for automatic analysis and fixing
      try {
        const freelyResult = await sendBugToFreely({
          ...data,
          reporter: userProfile
        })
        
        if (freelyResult.success) {
          console.log('✅ Bug sent to Freely AI! Report ID:', freelyResult.bug_report_id)
        }
      } catch (webhookError) {
        console.error('⚠️ Failed to send to Freely AI:', webhookError)
        // Don't fail the bug creation if webhook fails
      }

      navigate(`/bugs/${data.id}`)
    } catch (error) {
      console.error('Error creating bug:', error)
      setErrors({ general: 'Failed to create bug. Please try again.' })
    } finally {
      setLoading(false)
    }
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
          onClick={() => navigate('/bugs')}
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
            marginBottom: '4px'
          }}>
            Report New Bug
          </h1>
          <p style={{ color: '#666' }}>
            Provide detailed information to help track and resolve the issue.
          </p>
        </div>
      </div>

      <div className="card">
        {errors.general && (
          <div className="alert alert-error" style={{ marginBottom: '20px' }}>
            {errors.general}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Basic Information */}
          <div style={{ marginBottom: '32px' }}>
            <h3 style={{ 
              fontSize: '18px', 
              fontWeight: '600',
              marginBottom: '16px',
              color: '#333',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <Bug size={20} />
              Basic Information
            </h3>

            <div className="form-group">
              <label className="form-label">
                Bug Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className={`form-control ${errors.title ? 'error' : ''}`}
                placeholder="Brief description of the bug"
                disabled={loading}
              />
              {errors.title && (
                <div className="error-message">{errors.title}</div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">
                Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                className={`form-control ${errors.description ? 'error' : ''}`}
                placeholder="Detailed description of the bug"
                rows="4"
                disabled={loading}
              />
              {errors.description && (
                <div className="error-message">{errors.description}</div>
              )}
            </div>

            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px'
            }}>
              <div className="form-group">
                <label className="form-label">
                  <Folder size={16} style={{ marginRight: '4px' }} />
                  Project *
                </label>
                <select
                  name="project_id"
                  value={formData.project_id}
                  onChange={handleChange}
                  className={`form-control ${errors.project_id ? 'error' : ''}`}
                  disabled={loading}
                >
                  <option value="">Select Project</option>
                  {projects.map(project => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
                {errors.project_id && (
                  <div className="error-message">{errors.project_id}</div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">
                  <AlertTriangle size={16} style={{ marginRight: '4px' }} />
                  Priority
                </label>
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  className="form-control"
                  disabled={loading}
                >
                  {Object.values(BUG_PRIORITY).map(priority => (
                    <option key={priority} value={priority}>
                      {priority.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Severity
                </label>
                <select
                  name="severity"
                  value={formData.severity}
                  onChange={handleChange}
                  className="form-control"
                  disabled={loading}
                >
                  {Object.values(BUG_SEVERITY).map(severity => (
                    <option key={severity} value={severity}>
                      {severity.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">
                  <User size={16} style={{ marginRight: '4px' }} />
                  Assign To
                </label>
                <select
                  name="assignee_id"
                  value={formData.assignee_id}
                  onChange={handleChange}
                  className="form-control"
                  disabled={loading}
                >
                  <option value="">Unassigned</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.full_name} ({user.role})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Detailed Information */}
          <div style={{ marginBottom: '32px' }}>
            <h3 style={{ 
              fontSize: '18px', 
              fontWeight: '600',
              marginBottom: '16px',
              color: '#333'
            }}>
              Detailed Information
            </h3>

            <div className="form-group">
              <label className="form-label">
                Steps to Reproduce
              </label>
              <textarea
                name="steps_to_reproduce"
                value={formData.steps_to_reproduce}
                onChange={handleChange}
                className="form-control"
                placeholder="1. Go to...&#10;2. Click on...&#10;3. See error"
                rows="4"
                disabled={loading}
              />
            </div>

            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '16px'
            }}>
              <div className="form-group">
                <label className="form-label">
                  Expected Behavior
                </label>
                <textarea
                  name="expected_behavior"
                  value={formData.expected_behavior}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="What should happen?"
                  rows="3"
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Actual Behavior
                </label>
                <textarea
                  name="actual_behavior"
                  value={formData.actual_behavior}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="What actually happened?"
                  rows="3"
                  disabled={loading}
                />
              </div>
            </div>

            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '16px'
            }}>
              <div className="form-group">
                <label className="form-label">
                  Environment Information
                </label>
                <textarea
                  name="environment_info"
                  value={formData.environment_info}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="OS, device, app version, etc."
                  rows="3"
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Browser Information
                </label>
                <textarea
                  name="browser_info"
                  value={formData.browser_info}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="Browser name, version, extensions, etc."
                  rows="3"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                File Path
              </label>
              <input
                type="text"
                name="file_path"
                value={formData.file_path}
                onChange={handleChange}
                className="form-control"
                placeholder="Path to the file where the error occurred"
                disabled={loading}
              />
            </div>
          </div>

          {/* Submit Buttons */}
          <div style={{ 
            display: 'flex', 
            gap: '12px',
            paddingTop: '20px',
            borderTop: '1px solid #eee'
          }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="spinner" style={{ 
                    width: '16px', 
                    height: '16px', 
                    borderWidth: '2px' 
                  }}></div>
                  Creating Bug...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Create Bug Report
                </>
              )}
            </button>
            
            <button
              type="button"
              onClick={() => navigate('/bugs')}
              className="btn btn-secondary"
              disabled={loading}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreateBug