import React from 'react'
import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Navbar from './components/Layout/Navbar'
import Login from './components/Auth/Login'
import Register from './components/Auth/Register'
import Dashboard from './components/Dashboard/Dashboard'
import BugList from './components/Bugs/BugList'
import BugDetail from './components/Bugs/BugDetail'
import CreateBug from './components/Bugs/CreateBug'
import TestCaseList from './components/Tests/TestCaseList'
import TestCaseDetail from './components/Tests/TestCaseDetail'
import TestCaseEdit from './components/Tests/TestCaseEdit'
import CreateTestCase from './components/Tests/CreateTestCase'
import TestRunList from './components/Tests/TestRunList'
import CreateTestRun from './components/Tests/CreateTestRun'
import TestRunDetail from './components/Tests/TestRunDetail'
import UserManagement from './components/Admin/UserManagement'
import ProjectManagement from './components/Admin/ProjectManagement'
import Profile from './components/Profile/Profile'
import LoadingSpinner from './components/Common/LoadingSpinner'
import ErrorBoundary from './components/Error/ErrorBoundary'

// Protected Route Component
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, userProfile, loading } = useAuth()

  if (loading) {
    return <LoadingSpinner />
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (adminOnly && userProfile?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />
  }

  return children
}

// Public Route Component (redirect to dashboard if already logged in)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth()

  if (loading) {
    return <LoadingSpinner />
  }

  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}


function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="App">
          <Navbar />
          <ErrorBoundary>
            <main className="container" style={{ marginTop: '20px' }}>
              <Routes>
                {/* Public Routes */}
                <Route
                  path="/login"
                  element={
                    <PublicRoute>
                      <Login />
                    </PublicRoute>
                  }
                />
                <Route
                  path="/register"
                  element={
                    <PublicRoute>
                      <Register />
                    </PublicRoute>
                  }
                />

                {/* Protected Routes */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/bugs"
                  element={
                    <ProtectedRoute>
                      <BugList />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/bugs/new"
                  element={
                    <ProtectedRoute>
                      <CreateBug />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/bugs/:id"
                  element={
                    <ProtectedRoute>
                      <BugDetail />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/tests/cases"
                  element={
                    <ProtectedRoute>
                      <TestCaseList />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/tests/cases/new"
                  element={
                    <ProtectedRoute>
                      <CreateTestCase />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/tests/cases/:id"
                  element={
                    <ProtectedRoute>
                      <TestCaseDetail />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/tests/cases/:id/edit"
                  element={
                    <ProtectedRoute>
                      <TestCaseEdit />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/tests/runs"
                  element={
                    <ProtectedRoute>
                      <TestRunList />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/tests/runs/new"
                  element={
                    <ProtectedRoute>
                      <CreateTestRun />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/tests/runs/:id"
                  element={
                    <ProtectedRoute>
                      <TestRunDetail />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Only Routes */}
                <Route
                  path="/admin/users"
                  element={
                    <ProtectedRoute adminOnly>
                      <UserManagement />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/projects"
                  element={
                    <ProtectedRoute adminOnly>
                      <ProjectManagement />
                    </ProtectedRoute>
                  }
                />

                {/* Default redirect */}
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </main>
          </ErrorBoundary>
        </div>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App