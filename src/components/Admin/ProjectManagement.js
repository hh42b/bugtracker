import React, { useState, useEffect } from 'react'
import { supabase, TABLES } from '../../config/supabase'
import LoadingSpinner from '../Common/LoadingSpinner'
import Modal from '../Common/Modal'
import { 
  Folder, 
  Plus, 
  Edit, 
  Trash2, 
  Calendar,
  Search,
  Bug
} from 'lucide-react'
import { format } from 'date-fns'

const ProjectManagement = () => {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedProject, setSelectedProject] = useState(null)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    repo_url: ''
  })
  const [message, setMessage] = useState({ type: '', text: '' })

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from(TABLES.PROJECTS)
        .select(`
          *,
          bug_count:bugs(count),
          creator:created_by(full_name)
        `)
        .order('created_at', { ascending: false })

      if (error) throw error
      setProjects(data || [])
    } catch (error) {
      console.error('Error fetching projects:', error)
      setMessage({ type: 'error', text: 'Failed to fetch projects' })
    } finally {
      setLoading(false)
    }
  }

  const filteredProjects = projects.filter(project =>
    project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (project.description && project.description.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  const handleCreateProject = () => {
    setFormData({ name: '', description: '', repo_url: '' })
    setIsCreateModalOpen(true)
  }

  const handleEditProject = (project) => {
    setSelectedProject(project)
    setFormData({
      name: project.name,
      description: project.description || '',
      repo_url: project.repo_url || ''
    })
    setIsEditModalOpen(true)
  }

  const handleDeleteProject = (project) => {
    setSelectedProject(project)
    setIsDeleteModalOpen(true)
  }

  const handleCreateSubmit = async (e) => {
    e.preventDefault()
    
    try {
      const { error } = await supabase
        .from(TABLES.PROJECTS)
        .insert([formData])

      if (error) throw error

      setMessage({ type: 'success', text: 'Project created successfully' })
      setIsCreateModalOpen(false)
      fetchProjects()
    } catch (error) {
      console.error('Error creating project:', error)
      setMessage({ type: 'error', text: 'Failed to create project' })
    }
  }

  const handleEditSubmit = async (e) => {
    e.preventDefault()
    
    try {
      const { error } = await supabase
        .from(TABLES.PROJECTS)
        .update(formData)
        .eq('id', selectedProject.id)

      if (error) throw error

      setMessage({ type: 'success', text: 'Project updated successfully' })
      setIsEditModalOpen(false)
      fetchProjects()
    } catch (error) {
      console.error('Error updating project:', error)
      setMessage({ type: 'error', text: 'Failed to update project' })
    }
  }

  const handleDeleteConfirm = async () => {
    try {
      const { error } = await supabase
        .from(TABLES.PROJECTS)
        .delete()
        .eq('id', selectedProject.id)

      if (error) throw error

      setMessage({ type: 'success', text: 'Project deleted successfully' })
      setIsDeleteModalOpen(false)
      fetchProjects()
    } catch (error) {
      console.error('Error deleting project:', error)
      setMessage({ type: 'error', text: 'Failed to delete project' })
    }
  }

  if (loading) {
    return <LoadingSpinner message="Loading projects..." />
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
            Project Management
          </h1>
          <p style={{ color: '#666' }}>
            Manage projects and organize bug reports.
          </p>
        </div>
        <button 
          onClick={handleCreateProject}
          className="btn btn-primary"
        >
          <Plus size={16} />
          New Project
        </button>
      </div>

      {message.text && (
        <div className={`alert alert-${message.type}`} style={{ marginBottom: '20px' }}>
          {message.text}
        </div>
      )}

      {/* Search */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Search size={20} color="#666" />
          <input
            type="text"
            placeholder="Search projects by name or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-control"
            style={{ border: 'none', boxShadow: 'none' }}
          />
        </div>
      </div>

      {/* Projects List */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title" style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px' 
          }}>
            <Folder size={20} />
            Projects ({filteredProjects.length})
          </h2>
        </div>

        {filteredProjects.length === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '40px',
            color: '#666'
          }}>
            <Folder size={48} style={{ opacity: 0.3, marginBottom: '16px' }} />
            <p>No projects found.</p>
            <button 
              onClick={handleCreateProject}
              className="btn btn-primary"
              style={{ marginTop: '16px' }}
            >
              <Plus size={16} />
              Create First Project
            </button>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Bug Count</th>
                  <th>Created By</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProjects.map((project) => (
                  <tr key={project.id}>
                    <td>
                      <div>
                        <div style={{ 
                          fontWeight: '500', 
                          marginBottom: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}>
                          <Folder size={16} color="#007bff" />
                          {project.name}
                        </div>
                        {project.description && (
                          <div style={{ 
                            fontSize: '12px', 
                            color: '#666',
                            maxWidth: '300px'
                          }}>
                            {project.description}
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '4px',
                        color: '#666'
                      }}>
                        <Bug size={14} />
                        {project.bug_count?.[0]?.count || 0}
                      </div>
                    </td>
                    <td>{project.creator?.full_name || 'System'}</td>
                    <td className="text-muted text-small">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={12} />
                        {format(new Date(project.created_at), 'MMM dd, yyyy')}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => handleEditProject(project)}
                          className="btn btn-secondary"
                          style={{ padding: '4px 8px', fontSize: '12px' }}
                        >
                          <Edit size={12} />
                        </button>
                        {project.name !== 'Default Project' && (
                          <button
                            onClick={() => handleDeleteProject(project)}
                            className="btn btn-danger"
                            style={{ padding: '4px 8px', fontSize: '12px' }}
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

      {/* Create Project Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Project"
      >
        <form onSubmit={handleCreateSubmit}>
          <div className="form-group">
            <label className="form-label">Project Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="form-control"
              placeholder="Enter project name"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="form-control"
              placeholder="Enter project description (optional)"
              rows="3"
            />
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
            <button type="submit" className="btn btn-primary">
              <Plus size={16} />
              Create Project
            </button>
            <button 
              type="button" 
              onClick={() => setIsCreateModalOpen(false)}
              className="btn btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Project Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Project"
      >
        <form onSubmit={handleEditSubmit}>
          <div className="form-group">
            <label className="form-label">Project Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="form-control"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="form-control"
              rows="3"
            />
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
            <button type="submit" className="btn btn-primary">
              <Edit size={16} />
              Update Project
            </button>
            <button 
              type="button" 
              onClick={() => setIsEditModalOpen(false)}
              className="btn btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Project Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Project"
      >
        <div>
          <p style={{ marginBottom: '20px' }}>
            Are you sure you want to delete <strong>{selectedProject?.name}</strong>? 
            This will also delete all associated bugs. This action cannot be undone.
          </p>
          
          <div style={{ display: 'flex', gap: '12px' }}>
            <button 
              onClick={handleDeleteConfirm}
              className="btn btn-danger"
            >
              <Trash2 size={16} />
              Delete Project
            </button>
            <button 
              onClick={() => setIsDeleteModalOpen(false)}
              className="btn btn-secondary"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default ProjectManagement