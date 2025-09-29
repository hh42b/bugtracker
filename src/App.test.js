import React from 'react'
import { render } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import App from './App'

// Mock the AuthContext to avoid authentication issues in tests
jest.mock('./contexts/AuthContext', () => ({
  AuthProvider: ({ children }) => <div>{children}</div>,
  useAuth: () => ({
    user: null,
    userProfile: null,
    loading: false
  })
}))

// Mock all components to avoid complex dependencies
jest.mock('./components/Layout/Navbar', () => () => <div>Navbar</div>)
jest.mock('./components/Auth/Login', () => () => <div>Login</div>)
jest.mock('./components/Auth/Register', () => () => <div>Register</div>)
jest.mock('./components/Dashboard/Dashboard', () => () => <div>Dashboard</div>)
jest.mock('./components/Bugs/BugList', () => () => <div>BugList</div>)
jest.mock('./components/Bugs/BugDetail', () => () => <div>BugDetail</div>)
jest.mock('./components/Bugs/CreateBug', () => () => <div>CreateBug</div>)
jest.mock('./components/Tests/TestCaseList', () => () => <div>TestCaseList</div>)
jest.mock('./components/Tests/TestCaseDetail', () => () => <div>TestCaseDetail</div>)
jest.mock('./components/Tests/TestCaseEdit', () => () => <div>TestCaseEdit</div>)
jest.mock('./components/Tests/CreateTestCase', () => () => <div>CreateTestCase</div>)
jest.mock('./components/Tests/TestRunList', () => () => <div>TestRunList</div>)
jest.mock('./components/Tests/CreateTestRun', () => () => <div>CreateTestRun</div>)
jest.mock('./components/Tests/TestRunDetail', () => () => <div>TestRunDetail</div>)
jest.mock('./components/Admin/UserManagement', () => () => <div>UserManagement</div>)
jest.mock('./components/Admin/ProjectManagement', () => () => <div>ProjectManagement</div>)
jest.mock('./components/Profile/Profile', () => () => <div>Profile</div>)
jest.mock('./components/Common/LoadingSpinner', () => () => <div>LoadingSpinner</div>)
jest.mock('./components/Error/ErrorBoundary', () => ({ children }) => <div>{children}</div>)

describe('App', () => {
  test('renders without crashing', () => {
    render(<App />)
    // If render doesn't throw, test passes
  })
})