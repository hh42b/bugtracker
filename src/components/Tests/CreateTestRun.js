import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { supabase, TABLES } from '../../config/supabase'
import LoadingSpinner from '../Common/LoadingSpinner'
import { Calendar, Users, FileText, AlertCircle } from 'lucide-react'

const CreateTestRun = () => {
  const navigate = useNavigate()
  const { userProfile } = useAuth()
  const [loading, setLoading] = useState(false)
  const [projects, setProjects] = useState([])
  const [users, setUsers] = useState([])
  const [testCases, setTestCases] = useState([])
  const [selectedTestCases, setSelectedTestCases] = useState([])
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    project_id: '',
    assigned_to: '',
    scheduled_start: '',
    scheduled_end: ''
  })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    fetchInitialData()
  }, [])

  const fetchInitialData = async () => {
    try {
      setLoading(true)

      // Fetch projects
      const { data: projectsData, error: projectsError } = await supabase
        .from(TABLES.PROJECTS)
        .select('*')
        .order('name')

      if (projectsError) throw projectsError

      // Fetch users
      const { data: usersData, error: usersError } = await supabase
        .from(TABLES.PROFILES)
        .select('*')
        .order('full_name')

      if (usersError) throw usersError

      // Fetch test cases
      const { data: testCasesData, error: testCasesError } = await supabase
        .from(TABLES.TEST_CASES)
        .select('*')
        .eq('status', 'active')
        .order('title')

      if (testCasesError) throw testCasesError

      setProjects(projectsData)
      setUsers(usersData)
      setTestCases(testCasesData)
    } catch (error) {
      console.error('Error fetching data:', error)
      setErrors({ general: 'Failed to load form data' })
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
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

  const handleTestCaseToggle = (testCaseId) => {
    setSelectedTestCases(prev => {
      if (prev.includes(testCaseId)) {
        return prev.filter(id => id !== testCaseId)
      } else {
        return [...prev, testCaseId]
      }
    })
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.name.trim()) {
      newErrors.name = 'Test run name is required'
    }

    if (!formData.project_id) {
      newErrors.project_id = 'Project is required'
    }

    if (!formData.assigned_to) {
      newErrors.assigned_to = 'Assignee is required'
    }

    if (selectedTestCases.length === 0) {
      newErrors.test_cases = 'At least one test case must be selected'
    }

    if (formData.scheduled_start && formData.scheduled_end) {
      if (new Date(formData.scheduled_start) >= new Date(formData.scheduled_end)) {
        newErrors.scheduled_end = 'End date must be after start date'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    try {
      setLoading(true)

      // Create test run
      const testRunData = {
        ...formData,
        created_by: userProfile.id,
        status: 'planned',
        scheduled_start: formData.scheduled_start || null,
        scheduled_end: formData.scheduled_end || null
      }

      const { data: testRun, error: testRunError } = await supabase
        .from(TABLES.TEST_RUNS)
        .insert([testRunData])
        .select()
        .single()

      if (testRunError) throw testRunError

      // Create test executions for selected test cases
      const testExecutions = selectedTestCases.map(testCaseId => ({
        test_run_id: testRun.id,
        test_case_id: testCaseId,
        status: 'pending',
        assigned_to: formData.assigned_to
      }))

      const { error: executionsError } = await supabase
        .from(TABLES.TEST_EXECUTIONS)
        .insert(testExecutions)

      if (executionsError) throw executionsError

      navigate(`/tests/runs/${testRun.id}`)
    } catch (error) {
      console.error('Error creating test run:', error)
      setErrors({ general: 'Failed to create test run' })
    } finally {
      setLoading(false)
    }
  }

  const filteredTestCases = formData.project_id 
    ? testCases.filter(tc => tc.project_id === formData.project_id)
    : testCases

  if (loading && projects.length === 0) {
    return <LoadingSpinner message="Loading form data..." />
  }

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#333', marginBottom: '8px' }}>
          Create New Test Run
        </h1>
        <p style={{ color: '#666' }}>
          Plan and organize test case execution
        </p>
      </div>

      {errors.general && (
        <div className="alert alert-danger" style={{ marginBottom: '24px' }}>
          <AlertCircle size={16} />
          {errors.general}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="card" style={{ marginBottom: '24px' }}>
          <div className="card-header">
            <h2 className="card-title">Test Run Details</h2>
          </div>
          <div style={{ padding: '24px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
              <div className="form-group">
                <label htmlFor="name">Test Run Name *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                  placeholder="e.g., Sprint 1 Regression Testing"
                />
                {errors.name && <div className="invalid-feedback">{errors.name}</div>}
              </div>

              <div className="form-group">
                <label htmlFor="project_id">Project *</label>
                <select
                  id="project_id"
                  name="project_id"
                  value={formData.project_id}
                  onChange={handleInputChange}
                  className={`form-control ${errors.project_id ? 'is-invalid' : ''}`}
                >
                  <option value="">Select Project</option>
                  {projects.map(project => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
                {errors.project_id && <div className="invalid-feedback">{errors.project_id}</div>}
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '20px' }}>
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                className="form-control"
                rows="3"
                placeholder="Describe the purpose and scope of this test run..."
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
              <div className="form-group">
                <label htmlFor="assigned_to">Assigned To *</label>
                <select
                  id="assigned_to"
                  name="assigned_to"
                  value={formData.assigned_to}
                  onChange={handleInputChange}
                  className={`form-control ${errors.assigned_to ? 'is-invalid' : ''}`}
                >
                  <option value="">Select Assignee</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.full_name}
                    </option>
                  ))}
                </select>
                {errors.assigned_to && <div className="invalid-feedback">{errors.assigned_to}</div>}
              </div>

              <div className="form-group">
                <label htmlFor="scheduled_start">Scheduled Start</label>
                <input
                  type="datetime-local"
                  id="scheduled_start"
                  name="scheduled_start"
                  value={formData.scheduled_start}
                  onChange={handleInputChange}
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label htmlFor="scheduled_end">Scheduled End</label>
                <input
                  type="datetime-local"
                  id="scheduled_end"
                  name="scheduled_end"
                  value={formData.scheduled_end}
                  onChange={handleInputChange}
                  className={`form-control ${errors.scheduled_end ? 'is-invalid' : ''}`}
                />
                {errors.scheduled_end && <div className="invalid-feedback">{errors.scheduled_end}</div>}
              </div>
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: '24px' }}>
          <div className="card-header">
            <h2 className="card-title">Select Test Cases</h2>
            <p style={{ color: '#666', fontSize: '14px', margin: 0 }}>
              Choose test cases to include in this test run
            </p>
          </div>
          <div style={{ padding: '24px' }}>
            {errors.test_cases && (
              <div className="alert alert-danger" style={{ marginBottom: '16px' }}>
                <AlertCircle size={16} />
                {errors.test_cases}
              </div>
            )}

            {filteredTestCases.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                <FileText size={48} style={{ opacity: 0.3, marginBottom: '16px' }} />
                <p>
                  {formData.project_id 
                    ? 'No active test cases found for the selected project.'
                    : 'Please select a project to view available test cases.'
                  }
                </p>
              </div>
            ) : (
              <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
                  <input
                    type="checkbox"
                    id="select-all"
                    checked={selectedTestCases.length === filteredTestCases.length}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedTestCases(filteredTestCases.map(tc => tc.id))
                      } else {
                        setSelectedTestCases([])
                      }
                    }}
                    style={{ marginRight: '8px' }}
                  />
                  <label htmlFor="select-all" style={{ fontWeight: '500' }}>
                    Select All ({filteredTestCases.length} test cases)
                  </label>
                </div>

                {filteredTestCases.map(testCase => (
                  <div 
                    key={testCase.id}
                    style={{ 
                      display: 'flex', 
                      alignItems: 'flex-start',
                      padding: '12px',
                      border: '1px solid #e9ecef',
                      borderRadius: '4px',
                      marginBottom: '8px',
                      backgroundColor: selectedTestCases.includes(testCase.id) ? '#f8f9fa' : 'white'
                    }}
                  >
                    <input
                      type="checkbox"
                      id={`test-case-${testCase.id}`}
                      checked={selectedTestCases.includes(testCase.id)}
                      onChange={() => handleTestCaseToggle(testCase.id)}
                      style={{ marginRight: '12px', marginTop: '2px' }}
                    />
                    <div style={{ flex: 1 }}>
                      <label 
                        htmlFor={`test-case-${testCase.id}`}
                        style={{ 
                          fontWeight: '500', 
                          cursor: 'pointer',
                          marginBottom: '4px',
                          display: 'block'
                        }}
                      >
                        {testCase.title}
                      </label>
                      {testCase.description && (
                        <p style={{ 
                          color: '#666', 
                          fontSize: '14px', 
                          margin: 0,
                          marginBottom: '4px'
                        }}>
                          {testCase.description}
                        </p>
                      )}
                      <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: '#666' }}>
                        {testCase.feature_area && (
                          <span>Feature: {testCase.feature_area}</span>
                        )}
                        <span>Priority: {testCase.priority}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {selectedTestCases.length > 0 && (
              <div style={{ 
                marginTop: '16px', 
                padding: '12px', 
                backgroundColor: '#e7f3ff', 
                borderRadius: '4px',
                fontSize: '14px'
              }}>
                <strong>{selectedTestCases.length}</strong> test case(s) selected
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Creating...' : 'Create Test Run'}
          </button>
          <button 
            type="button" 
            className="btn btn-secondary"
            onClick={() => navigate('/tests/runs')}
            disabled={loading}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

export default CreateTestRun