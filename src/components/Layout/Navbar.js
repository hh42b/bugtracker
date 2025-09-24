import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { 
  Bug, 
  Home, 
  Plus, 
  Users, 
  Settings, 
  User, 
  LogOut, 
  Menu,
  X,
  FileText,
  Play
} from 'lucide-react'

const Navbar = () => {
  const { user, userProfile, signOut, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  if (!user) {
    return null
  }

  return (
    <nav style={{
      backgroundColor: '#fff',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      padding: '0 20px',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div className="container" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        height: '60px'
      }}>
        {/* Logo */}
        <Link 
          to="/dashboard" 
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            textDecoration: 'none',
            color: '#333',
            fontWeight: '600',
            fontSize: '18px'
          }}
        >
          <Bug size={24} color="#007bff" />
          Bug Tracker
        </Link>

        {/* Desktop Navigation */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '24px'
        }} className="desktop-nav">
          <Link 
            to="/dashboard" 
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              textDecoration: 'none',
              color: '#666',
              padding: '8px 12px',
              borderRadius: '4px',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#f8f9fa'
              e.target.style.color = '#333'
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = 'transparent'
              e.target.style.color = '#666'
            }}
          >
            <Home size={16} />
            Dashboard
          </Link>

          <Link 
            to="/bugs" 
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              textDecoration: 'none',
              color: '#666',
              padding: '8px 12px',
              borderRadius: '4px',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#f8f9fa'
              e.target.style.color = '#333'
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = 'transparent'
              e.target.style.color = '#666'
            }}
          >
            <Bug size={16} />
            Bugs
          </Link>

          {/* Tests Dropdown */}
          <div style={{ position: 'relative' }}>
            <span style={{
              color: '#666',
              padding: '8px 12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              borderRadius: '4px',
              transition: 'all 0.2s ease'
            }} className="tests-menu">
              <FileText size={16} />
              Tests
            </span>
            <div style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              backgroundColor: 'white',
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
              borderRadius: '4px',
              minWidth: '160px',
              display: 'none'
            }} className="tests-dropdown">
              <Link 
                to="/tests/cases"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '12px 16px',
                  textDecoration: 'none',
                  color: '#333',
                  borderBottom: '1px solid #eee'
                }}
              >
                <FileText size={16} />
                Test Cases
              </Link>
              <Link 
                to="/tests/runs"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '12px 16px',
                  textDecoration: 'none',
                  color: '#333'
                }}
              >
                <Play size={16} />
                Test Runs
              </Link>
            </div>
          </div>

          <Link 
            to="/bugs/new" 
            className="btn btn-primary"
            style={{ textDecoration: 'none' }}
          >
            <Plus size={16} />
            New Bug
          </Link>

          {isAdmin() && (
            <div style={{ position: 'relative' }}>
              <span style={{
                color: '#666',
                padding: '8px 12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}>
                <Settings size={16} />
                Admin
              </span>
              <div style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                backgroundColor: 'white',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                borderRadius: '4px',
                minWidth: '160px',
                display: 'none'
              }} className="admin-dropdown">
                <Link 
                  to="/admin/users"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '12px 16px',
                    textDecoration: 'none',
                    color: '#333',
                    borderBottom: '1px solid #eee'
                  }}
                >
                  <Users size={16} />
                  Manage Users
                </Link>
                <Link 
                  to="/admin/projects"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '12px 16px',
                    textDecoration: 'none',
                    color: '#333'
                  }}
                >
                  <Settings size={16} />
                  Manage Projects
                </Link>
              </div>
            </div>
          )}

          {/* User Menu */}
          <div style={{ position: 'relative' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              padding: '8px 12px',
              borderRadius: '4px',
              transition: 'all 0.2s ease'
            }} className="user-menu">
              <User size={16} />
              <span>{userProfile?.full_name || user.email}</span>
            </div>
            <div style={{
              position: 'absolute',
              top: '100%',
              right: 0,
              backgroundColor: 'white',
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
              borderRadius: '4px',
              minWidth: '160px',
              display: 'none'
            }} className="user-dropdown">
              <Link 
                to="/profile"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '12px 16px',
                  textDecoration: 'none',
                  color: '#333',
                  borderBottom: '1px solid #eee'
                }}
              >
                <User size={16} />
                Profile
              </Link>
              <button 
                onClick={handleSignOut}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '12px 16px',
                  background: 'none',
                  border: 'none',
                  color: '#dc3545',
                  cursor: 'pointer',
                  width: '100%',
                  textAlign: 'left'
                }}
              >
                <LogOut size={16} />
                Sign Out
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Button */}
        <button 
          onClick={toggleMenu}
          style={{
            display: 'none',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '8px'
          }}
          className="mobile-menu-btn"
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div style={{
          display: 'none',
          backgroundColor: 'white',
          borderTop: '1px solid #eee',
          padding: '16px 0'
        }} className="mobile-menu">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <Link to="/dashboard" onClick={() => setIsMenuOpen(false)}>Dashboard</Link>
            <Link to="/bugs" onClick={() => setIsMenuOpen(false)}>Bugs</Link>
            <Link to="/tests/cases" onClick={() => setIsMenuOpen(false)}>Test Cases</Link>
            <Link to="/tests/runs" onClick={() => setIsMenuOpen(false)}>Test Runs</Link>
            <Link to="/bugs/new" onClick={() => setIsMenuOpen(false)}>New Bug</Link>
            {isAdmin() && (
              <>
                <Link to="/admin/users" onClick={() => setIsMenuOpen(false)}>Manage Users</Link>
                <Link to="/admin/projects" onClick={() => setIsMenuOpen(false)}>Manage Projects</Link>
              </>
            )}
            <Link to="/profile" onClick={() => setIsMenuOpen(false)}>Profile</Link>
            <button onClick={handleSignOut} style={{ textAlign: 'left' }}>Sign Out</button>
          </div>
        </div>
      )}

  <style>{`
        .desktop-nav {
          display: flex;
        }
        .mobile-menu-btn {
          display: none !important;
        }
        .mobile-menu {
          display: none !important;
        }
        
        @media (max-width: 768px) {
          .desktop-nav {
            display: none;
          }
          .mobile-menu-btn {
            display: block !important;
          }
          .mobile-menu {
            display: block !important;
          }
        }

        .user-menu:hover + .user-dropdown,
        .user-dropdown:hover {
          display: block !important;
        }

        .admin-dropdown {
          display: none !important;
        }
        
        .admin-dropdown:hover,
        .admin-dropdown:focus-within {
          display: block !important;
        }

        .tests-menu:hover + .tests-dropdown,
        .tests-dropdown:hover {
          display: block !important;
        }

        .tests-menu:hover {
          background-color: #f8f9fa !important;
          color: #333 !important;
        }
      `}</style>
    </nav>
  )
}

export default Navbar