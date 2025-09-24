import React, { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { supabase, TABLES, USER_ROLES } from '../../config/supabase'
import LoadingSpinner from '../Common/LoadingSpinner'
import Modal from '../Common/Modal'
import { 
  Users, 
  Plus, 
  Edit, 
  Trash2, 
  Shield, 
  Mail,
  Calendar,
  Search
} from 'lucide-react'
import { format } from 'date-fns'

const UserManagement = () => {
  const { userProfile } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedUser, setSelectedUser] = useState(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [editFormData, setEditFormData] = useState({
    full_name: '',
    role: 'tracker'
  })
  const [message, setMessage] = useState({ type: '', text: '' })

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from(TABLES.USERS)
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setUsers(data || [])
    } catch (error) {
      console.error('Error fetching users:', error)
      setMessage({ type: 'error', text: 'Failed to fetch users' })
    } finally {
      setLoading(false)
    }
  }

  const filteredUsers = users.filter(user =>
    user.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleEditUser = (user) => {
    setSelectedUser(user)
    setEditFormData({
      full_name: user.full_name,
      role: user.role
    })
    setIsEditModalOpen(true)
  }

  const handleDeleteUser = (user) => {
    setSelectedUser(user)
    setIsDeleteModalOpen(true)
  }

  const handleEditSubmit = async (e) => {
    e.preventDefault()
    
    try {
      const { error } = await supabase
        .from(TABLES.USERS)
        .update(editFormData)
        .eq('id', selectedUser.id)

      if (error) throw error

      setMessage({ type: 'success', text: 'User updated successfully' })
      setIsEditModalOpen(false)
      fetchUsers()
    } catch (error) {
      console.error('Error updating user:', error)
      setMessage({ type: 'error', text: 'Failed to update user' })
    }
  }

  const handleDeleteConfirm = async () => {
    try {
      // Don't allow deleting yourself
      if (selectedUser.id === userProfile.id) {
        setMessage({ type: 'error', text: 'You cannot delete your own account' })
        setIsDeleteModalOpen(false)
        return
      }

      const { error } = await supabase
        .from(TABLES.USERS)
        .delete()
        .eq('id', selectedUser.id)

      if (error) throw error

      setMessage({ type: 'success', text: 'User deleted successfully' })
      setIsDeleteModalOpen(false)
      fetchUsers()
    } catch (error) {
      console.error('Error deleting user:', error)
      setMessage({ type: 'error', text: 'Failed to delete user' })
    }
  }

  if (loading) {
    return <LoadingSpinner message="Loading users..." />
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
            User Management
          </h1>
          <p style={{ color: '#666' }}>
            Manage user accounts and permissions.
          </p>
        </div>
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
            placeholder="Search users by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-control"
            style={{ border: 'none', boxShadow: 'none' }}
          />
        </div>
      </div>

      {/* Users List */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="card-title" style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px' 
            }}>
              <Users size={20} />
              Users ({filteredUsers.length})
            </h2>
          </div>
        </div>

        {filteredUsers.length === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '40px',
            color: '#666'
          }}>
            <Users size={48} style={{ opacity: 0.3, marginBottom: '16px' }} />
            <p>No users found.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Created</th>
                  <th>Last Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div>
                        <div style={{ fontWeight: '500', marginBottom: '4px' }}>
                          {user.full_name}
                        </div>
                        <div style={{ 
                          fontSize: '12px', 
                          color: '#666',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}>
                          <Mail size={12} />
                          {user.email}
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${user.role === 'admin' ? 'badge-high' : 'badge-medium'}`}>
                        <Shield size={12} style={{ marginRight: '4px' }} />
                        {user.role.toUpperCase()}
                      </span>
                    </td>
                    <td className="text-muted text-small">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={12} />
                        {format(new Date(user.created_at), 'MMM dd, yyyy')}
                      </div>
                    </td>
                    <td className="text-muted text-small">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={12} />
                        {format(new Date(user.updated_at), 'MMM dd, yyyy')}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => handleEditUser(user)}
                          className="btn btn-secondary"
                          style={{ padding: '4px 8px', fontSize: '12px' }}
                        >
                          <Edit size={12} />
                        </button>
                        {user.id !== userProfile.id && (
                          <button
                            onClick={() => handleDeleteUser(user)}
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

      {/* Edit User Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit User"
      >
        <form onSubmit={handleEditSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              value={editFormData.full_name}
              onChange={(e) => setEditFormData(prev => ({ ...prev, full_name: e.target.value }))}
              className="form-control"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Role</label>
            <select
              value={editFormData.role}
              onChange={(e) => setEditFormData(prev => ({ ...prev, role: e.target.value }))}
              className="form-control"
            >
              {Object.values(USER_ROLES).map(role => (
                <option key={role} value={role}>
                  {role.toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
            <button type="submit" className="btn btn-primary">
              <Edit size={16} />
              Update User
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

      {/* Delete User Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete User"
      >
        <div>
          <p style={{ marginBottom: '20px' }}>
            Are you sure you want to delete <strong>{selectedUser?.full_name}</strong>? 
            This action cannot be undone.
          </p>
          
          <div style={{ display: 'flex', gap: '12px' }}>
            <button 
              onClick={handleDeleteConfirm}
              className="btn btn-danger"
            >
              <Trash2 size={16} />
              Delete User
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

export default UserManagement