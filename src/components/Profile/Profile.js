import React, { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { User, Mail, Shield, Save, AlertCircle } from 'lucide-react'

const Profile = () => {
  const { user, userProfile, updateProfile } = useAuth()
  const [formData, setFormData] = useState({
    full_name: userProfile?.full_name || '',
    email: user?.email || ''
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage({ type: '', text: '' })

    try {
      const { error } = await updateProfile({
        full_name: formData.full_name
      })

      if (error) {
        setMessage({ type: 'error', text: error.message })
      } else {
        setMessage({ type: 'success', text: 'Profile updated successfully!' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'An unexpected error occurred' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ 
          fontSize: '28px', 
          fontWeight: '700', 
          color: '#333',
          marginBottom: '8px'
        }}>
          Profile Settings
        </h1>
        <p style={{ color: '#666' }}>
          Manage your account information and preferences.
        </p>
      </div>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
        gap: '24px'
      }}>
        {/* Profile Information */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title" style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px' 
            }}>
              <User size={20} />
              Profile Information
            </h2>
          </div>

          {message.text && (
            <div className={`alert alert-${message.type}`} style={{ marginBottom: '20px' }}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">
                <User size={16} style={{ marginRight: '4px' }} />
                Full Name
              </label>
              <input
                type="text"
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                className="form-control"
                placeholder="Enter your full name"
                disabled={loading}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <Mail size={16} style={{ marginRight: '4px' }} />
                Email Address
              </label>
              <input
                type="email"
                value={formData.email}
                className="form-control"
                disabled
                style={{ backgroundColor: '#f8f9fa', color: '#666' }}
              />
              <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                Email cannot be changed. Contact an administrator if needed.
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                <Shield size={16} style={{ marginRight: '4px' }} />
                Role
              </label>
              <input
                type="text"
                value={userProfile?.role?.toUpperCase() || 'TRACKER'}
                className="form-control"
                disabled
                style={{ backgroundColor: '#f8f9fa', color: '#666' }}
              />
              <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                Role is assigned by administrators.
              </div>
            </div>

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
                  Updating...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Update Profile
                </>
              )}
            </button>
          </form>
        </div>

        {/* Account Information */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title" style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px' 
            }}>
              <AlertCircle size={20} />
              Account Information
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ 
                fontSize: '14px', 
                fontWeight: '500', 
                color: '#333',
                marginBottom: '4px',
                display: 'block'
              }}>
                Account Created
              </label>
              <div style={{ color: '#666' }}>
                {user?.created_at ? new Date(user.created_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                }) : 'Unknown'}
              </div>
            </div>

            <div>
              <label style={{ 
                fontSize: '14px', 
                fontWeight: '500', 
                color: '#333',
                marginBottom: '4px',
                display: 'block'
              }}>
                Last Updated
              </label>
              <div style={{ color: '#666' }}>
                {userProfile?.updated_at ? new Date(userProfile.updated_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                }) : 'Never'}
              </div>
            </div>

            <div>
              <label style={{ 
                fontSize: '14px', 
                fontWeight: '500', 
                color: '#333',
                marginBottom: '4px',
                display: 'block'
              }}>
                User ID
              </label>
              <div style={{ 
                color: '#666',
                fontSize: '12px',
                fontFamily: 'monospace',
                backgroundColor: '#f8f9fa',
                padding: '8px',
                borderRadius: '4px',
                wordBreak: 'break-all'
              }}>
                {user?.id}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Security Notice */}
      <div className="card" style={{ marginTop: '24px' }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'flex-start', 
          gap: '12px',
          padding: '16px',
          backgroundColor: '#fff3cd',
          border: '1px solid #ffeaa7',
          borderRadius: '4px'
        }}>
          <AlertCircle size={20} color="#856404" style={{ marginTop: '2px' }} />
          <div>
            <h4 style={{ 
              fontSize: '16px', 
              fontWeight: '600', 
              color: '#856404',
              marginBottom: '4px'
            }}>
              Security Notice
            </h4>
            <p style={{ 
              color: '#856404', 
              fontSize: '14px',
              margin: 0,
              lineHeight: '1.4'
            }}>
              To change your email address or password, please contact your system administrator. 
              For security reasons, these changes require administrative approval.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile