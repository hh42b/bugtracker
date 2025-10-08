import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase, TABLES } from '../../config/supabase'
import { useAuth } from '../../contexts/AuthContext'
import LoadingSpinner from '../Common/LoadingSpinner'
import StatusBadge from '../Common/StatusBadge'
import Modal from '../Common/Modal'
import {
  ArrowLeft,
  Edit,
  Trash2,
  MessageCircle,
  Paperclip,
  Calendar,
  User,
  AlertTriangle,
  Flag,
  Folder,
  Clock,
  Send,
  Download,
  X
} from 'lucide-react'
import ZencoderButton from './ZencoderButton'
import ZencoderAnalysisPanel from './ZencoderAnalysisPanel'
import { format } from 'date-fns'

const BugDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { userProfile } = useAuth()
  const [bug, setBug] = useState(null)
  const [comments, setComments] = useState([])
  const [attachments, setAttachments] = useState([])
  const [loading, setLoading] = useState(true)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [newComment, setNewComment] = useState('')
  const [submittingComment, setSubmittingComment] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [editFormData, setEditFormData] = useState({
    title: '',
    description: '',
    status: '',
    priority: '',
    severity: '',
    assignee_id: ''
  })
  const [users, setUsers] = useState([])

  useEffect(() => {
    if (id) {
      fetchBugDetails()
      fetchUsers()
    }
  }, [id])

  const fetchBugDetails = async () => {
    try {
      setLoading(true);

      // Fetch bug details
      const { data: bugData, error: bugError } = await supabase
        .from(TABLES.BUGS)
        .select(`
          *,
          project:project_id(name),
          reporter:reporter_id(full_name, email),
          assignee:assignee_id(full_name, email)
        `)
        .eq('id', id)
        .single();

      if (bugError) {
        setMessage({ type: 'error', text: 'Failed to fetch bug details' });
        setBug(null);
        return;
      }
      setBug(bugData);

      // Fetch comments
      const { data: commentsData, error: commentsError } = await supabase
        .from(TABLES.COMMENTS)
        .select(`
          *,
          user:user_id(full_name, email)
        `)
        .eq('bug_id', id)
        .order('created_at', { ascending: true })

      if (commentsError) {
        setMessage({ type: 'error', text: 'Failed to fetch comments' });
      }
      setComments(commentsData || [])

      // Fetch attachments
      const { data: attachmentsData, error: attachmentsError } = await supabase
        .from(TABLES.ATTACHMENTS)
        .select(`
          *,
          uploader:user_id(full_name)
        `)
        .eq('bug_id', id)
        .order('created_at', { ascending: false })

      if (attachmentsError) {
        setMessage({ type: 'error', text: 'Failed to fetch attachments' });
      }
      setAttachments(attachmentsData || [])

      // Set edit form data
      setEditFormData({
        title: bugData.title,
        description: bugData.description,
        status: bugData.status,
        priority: bugData.priority,
        severity: bugData.severity,
        assignee_id: bugData.assignee_id || ''
      })

    } catch (error) {
      setMessage({ type: 'error', text: 'Unexpected error fetching bug details' });
      setBug(null);
    } finally {
      setLoading(false);
    }
  }

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from(TABLES.USERS)
        .select('id, full_name, email')
        .order('full_name')

      if (error) throw error
      setUsers(data || [])
    } catch (error) {
      console.error('Error fetching users:', error)
    }
  }

  const handleAddComment = async (e) => {
    e.preventDefault()
    if (!newComment.trim()) return

    try {
      setSubmittingComment(true)
      const { error } = await supabase
        .from(TABLES.COMMENTS)
        .insert([{
          bug_id: id,
          user_id: userProfile.id,
          content: newComment.trim()
        }])

      if (error) throw error

      setNewComment('')
      fetchBugDetails() // Refresh to get new comment
      setMessage({ type: 'success', text: 'Comment added successfully' })
    } catch (error) {
      console.error('Error adding comment:', error)
      setMessage({ type: 'error', text: 'Failed to add comment' })
    } finally {
      setSubmittingComment(false)
    }
  }

  const handleEditBug = async (e) => {
    e.preventDefault()
    
    try {
      const { error } = await supabase
        .from(TABLES.BUGS)
        .update({
          title: editFormData.title,
          description: editFormData.description,
          status: editFormData.status,
          priority: editFormData.priority,
          severity: editFormData.severity,
          assignee_id: editFormData.assignee_id || null,
        })
        .eq('id', id)

      if (error) throw error

      setMessage({ type: 'success', text: 'Bug updated successfully' })
      setIsEditModalOpen(false)
      fetchBugDetails()
    } catch (error) {
      console.error('Error updating bug:', error)
      setMessage({ type: 'error', text: 'Failed to update bug' })
    }
  }

  const handleDeleteBug = async () => {
    try {
      const { error } = await supabase
        .from(TABLES.BUGS)
        .delete()
        .eq('id', id)

      if (error) throw error

      setMessage({ type: 'success', text: 'Bug deleted successfully' })
      navigate('/bugs')
    } catch (error) {
      console.error('Error deleting bug:', error)
      setMessage({ type: 'error', text: 'Failed to delete bug' })
    }
  }

  const canEdit = userProfile && (userProfile.role === 'admin' || bug?.reporter_id === userProfile.id)

  if (loading) {
    return <LoadingSpinner message="Loading bug details..." />
  }

  if (!bug) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <p>Bug not found.</p>
        <button onClick={() => navigate('/bugs')} className="btn btn-primary">
          Back to Bugs
        </button>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'flex-start',
        marginBottom: '24px',
        gap: '16px'
      }}>
        <div style={{ flex: 1 }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '12px',
            marginBottom: '8px'
          }}>
            <button 
              onClick={() => navigate('/bugs')}
              className="btn btn-secondary"
              style={{ padding: '8px' }}
            >
              <ArrowLeft size={16} />
            </button>
            <h1 style={{ 
              fontSize: '24px', 
              fontWeight: '700', 
              color: '#333',
              margin: 0
            }}>
              Bug #{bug.id}
            </h1>
            <StatusBadge status={bug.status} />
          </div>
          <h2 style={{ 
            fontSize: '20px', 
            fontWeight: '500', 
            color: '#555',
            margin: 0
          }}>
            {bug.title}
          </h2>
        </div>

        {canEdit && (
          <div style={{ display: 'flex', gap: '8px' }}>
            <button 
              onClick={() => setIsEditModalOpen(true)}
              className="btn btn-primary"
            >
              <Edit size={16} />
              Edit
            </button>
            <button 
              onClick={() => setIsDeleteModalOpen(true)}
              className="btn btn-danger"
            >
              <Trash2 size={16} />
              Delete
            </button>
          </div>
        )}
      </div>

      {message.text && (
        <div className={`alert alert-${message.type}`} style={{ marginBottom: '20px' }}>
          {message.text}
        </div>
      )}

      <div className="bug-detail-grid">
        {/* Main Content */}
        <div>
          {/* Bug Details */}
          <div className="card" style={{ marginBottom: '24px' }}>
            <div className="card-header">
              <h3 className="card-title">Description</h3>
            </div>
            <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
              {bug.description}
            </div>
            <ZencoderButton
              bugId={bug.id}
              bugStatus={bug.status}
              onStatusUpdate={(newStatus) => setBug({ ...bug, status: newStatus })}
            />
          </div>

          {/* Zencoder Analysis Panel */}
          <ZencoderAnalysisPanel bugId={bug.id} />

          {/* Attachments */}
          {attachments.length > 0 && (
            <div className="card" style={{ marginBottom: '24px' }}>
              <div className="card-header">
                <h3 className="card-title" style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '8px' 
                }}>
                  <Paperclip size={18} />
                  Attachments ({attachments.length})
                </h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {attachments.map((attachment) => (
                  <div 
                    key={attachment.id}
                    style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px',
                      border: '1px solid #e0e0e0',
                      borderRadius: '6px'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: '500' }}>{attachment.file_name || attachment.filename}</div>
                      <div style={{ fontSize: '12px', color: '#666' }}>
                        Uploaded by {attachment.uploader?.full_name} on{' '}
                        {format(new Date(attachment.created_at), 'MMM dd, yyyy')}
                      </div>
                    </div>
                    <button className="btn btn-secondary" style={{ padding: '4px 8px' }}>
                      <Download size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Comments */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title" style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px' 
              }}>
                <MessageCircle size={18} />
                Comments ({comments.length})
              </h3>
            </div>

            {/* Add Comment Form */}
            <form onSubmit={handleAddComment} style={{ marginBottom: '20px' }}>
              <div className="form-group">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="form-control"
                  placeholder="Add a comment..."
                  rows="3"
                  required
                />
              </div>
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={submittingComment || !newComment.trim()}
              >
                <Send size={16} />
                {submittingComment ? 'Adding...' : 'Add Comment'}
              </button>
            </form>

            {/* Comments List */}
            {comments.length === 0 ? (
              <div style={{ 
                textAlign: 'center', 
                padding: '20px',
                color: '#666'
              }}>
                <MessageCircle size={32} style={{ opacity: 0.3, marginBottom: '8px' }} />
                <p>No comments yet. Be the first to comment!</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {comments.map((comment) => (
                  <div 
                    key={comment.id}
                    style={{ 
                      padding: '16px',
                      border: '1px solid #e0e0e0',
                      borderRadius: '8px',
                      backgroundColor: '#f9f9f9'
                    }}
                  >
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '8px'
                    }}>
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '8px',
                        fontWeight: '500'
                      }}>
                        <User size={16} />
                        {comment.user?.full_name}
                      </div>
                      <div style={{ 
                        fontSize: '12px', 
                        color: '#666',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}>
                        <Clock size={12} />
                        {format(new Date(comment.created_at), 'MMM dd, yyyy HH:mm')}
                      </div>
                    </div>
                    <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>
                      {comment.content}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div>
          {/* Bug Info */}
          <div className="card" style={{ marginBottom: '24px' }}>
            <div className="card-header">
              <h3 className="card-title">Bug Information</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#666' }}>
                  STATUS
                </label>
                <div style={{ marginTop: '4px' }}>
                  <StatusBadge status={bug.status} />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#666' }}>
                  PRIORITY
                </label>
                <div style={{ 
                  marginTop: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  <Flag size={14} color={
                    bug.priority === 'high' ? '#dc3545' :
                    bug.priority === 'medium' ? '#ffc107' : '#28a745'
                  } />
                  <span style={{ textTransform: 'capitalize' }}>{bug.priority}</span>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#666' }}>
                  SEVERITY
                </label>
                <div style={{ 
                  marginTop: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  <AlertTriangle size={14} color={
                    bug.severity === 'critical' ? '#dc3545' :
                    bug.severity === 'major' ? '#fd7e14' :
                    bug.severity === 'minor' ? '#ffc107' : '#28a745'
                  } />
                  <span style={{ textTransform: 'capitalize' }}>{bug.severity}</span>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#666' }}>
                  PROJECT
                </label>
                <div style={{ 
                  marginTop: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  <Folder size={14} />
                  {bug.project?.name || 'No Project'}
                </div>
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#666' }}>
                  REPORTED BY
                </label>
                <div style={{ 
                  marginTop: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  <User size={14} />
                  {bug.reporter?.full_name}
                </div>
              </div>

              {bug.assignee && (
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '600', color: '#666' }}>
                    ASSIGNED TO
                  </label>
                  <div style={{ 
                    marginTop: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    <User size={14} />
                    {bug.assignee.full_name}
                  </div>
                </div>
              )}

              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#666' }}>
                  CREATED
                </label>
                <div style={{ 
                  marginTop: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  <Calendar size={14} />
                  {format(new Date(bug.created_at), 'MMM dd, yyyy HH:mm')}
                </div>
              </div>

              {bug.updated_at !== bug.created_at && (
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '600', color: '#666' }}>
                    LAST UPDATED
                  </label>
                  <div style={{ 
                    marginTop: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    <Clock size={14} />
                    {format(new Date(bug.updated_at), 'MMM dd, yyyy HH:mm')}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Bug Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Bug"
      >
        <form onSubmit={handleEditBug}>
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input
              type="text"
              value={editFormData.title}
              onChange={(e) => setEditFormData(prev => ({ ...prev, title: e.target.value }))}
              className="form-control"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea
              value={editFormData.description}
              onChange={(e) => setEditFormData(prev => ({ ...prev, description: e.target.value }))}
              className="form-control"
              rows="4"
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                value={editFormData.status}
                onChange={(e) => setEditFormData(prev => ({ ...prev, status: e.target.value }))}
                className="form-control"
              >
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Priority</label>
              <select
                value={editFormData.priority}
                onChange={(e) => setEditFormData(prev => ({ ...prev, priority: e.target.value }))}
                className="form-control"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Severity</label>
              <select
                value={editFormData.severity}
                onChange={(e) => setEditFormData(prev => ({ ...prev, severity: e.target.value }))}
                className="form-control"
              >
                <option value="low">Low</option>
                <option value="minor">Minor</option>
                <option value="major">Major</option>
                <option value="critical">Critical</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Assign To</label>
              <select
                value={editFormData.assignee_id}
                onChange={(e) => setEditFormData(prev => ({ ...prev, assignee_id: e.target.value }))}
                className="form-control"
              >
                <option value="">Unassigned</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.full_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
            <button type="submit" className="btn btn-primary">
              <Edit size={16} />
              Update Bug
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

      {/* Delete Bug Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Bug"
      >
        <div>
          <p style={{ marginBottom: '20px' }}>
            Are you sure you want to delete this bug? This will also delete all 
            associated comments and attachments. This action cannot be undone.
          </p>
          
          <div style={{ display: 'flex', gap: '12px' }}>
            <button 
              onClick={handleDeleteBug}
              className="btn btn-danger"
            >
              <Trash2 size={16} />
              Delete Bug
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

export default BugDetail