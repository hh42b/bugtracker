import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import Navbar from './Navbar'
import { useAuth } from '../../contexts/AuthContext'

// Mock the AuthContext
jest.mock('../../contexts/AuthContext')

// Mock react-router-dom
const mockNavigate = jest.fn()
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  Link: ({ to, children, onClick, ...props }) => (
    <a href={to} onClick={onClick} {...props}>{children}</a>
  )
}))

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  Bug: ({ size, color }) => <span data-testid="bug-icon" data-size={size} data-color={color}>🐛</span>,
  Home: ({ size }) => <span data-testid="home-icon" data-size={size}>🏠</span>,
  Plus: ({ size }) => <span data-testid="plus-icon" data-size={size}>+</span>,
  Users: ({ size }) => <span data-testid="users-icon" data-size={size}>👥</span>,
  Settings: ({ size }) => <span data-testid="settings-icon" data-size={size}>⚙️</span>,
  User: ({ size }) => <span data-testid="user-icon" data-size={size}>👤</span>,
  LogOut: ({ size }) => <span data-testid="logout-icon" data-size={size}>🚪</span>,
  Menu: ({ size }) => <span data-testid="menu-icon" data-size={size}>☰</span>,
  X: ({ size }) => <span data-testid="x-icon" data-size={size}>✕</span>,
  FileText: ({ size }) => <span data-testid="file-text-icon" data-size={size}>📄</span>,
  Play: ({ size }) => <span data-testid="play-icon" data-size={size}>▶️</span>
}))

const renderNavbar = () => {
  return render(
    <BrowserRouter>
      <Navbar />
    </BrowserRouter>
  )
}

describe('Navbar', () => {
  const mockSignOut = jest.fn()
  
  beforeEach(() => {
    mockNavigate.mockClear()
    mockSignOut.mockClear()
  })

  test('does not render when user is not logged in', () => {
    useAuth.mockReturnValue({
      user: null,
      userProfile: null,
      signOut: mockSignOut,
      isAdmin: () => false
    })

    const { container } = renderNavbar()
    
    expect(container.firstChild).toBeNull()
  })

  test('renders navigation when user is logged in', () => {
    useAuth.mockReturnValue({
      user: { id: '123', email: 'test@example.com' },
      userProfile: { full_name: 'Test User', role: 'tracker' },
      signOut: mockSignOut,
      isAdmin: () => false
    })

    renderNavbar()
    
    expect(screen.getByText('Bug Tracker')).toBeInTheDocument()
    expect(screen.getByText('Dashboard')).toBeInTheDocument()
    expect(screen.getByText('Bugs')).toBeInTheDocument()
    expect(screen.getByText('Tests')).toBeInTheDocument()
    expect(screen.getByText('New Bug')).toBeInTheDocument()
  })

  test('displays user name when userProfile has full_name', () => {
    useAuth.mockReturnValue({
      user: { id: '123', email: 'test@example.com' },
      userProfile: { full_name: 'John Doe', role: 'tracker' },
      signOut: mockSignOut,
      isAdmin: () => false
    })

    renderNavbar()
    
    expect(screen.getByText('John Doe')).toBeInTheDocument()
  })

  test('displays user email when userProfile has no full_name', () => {
    useAuth.mockReturnValue({
      user: { id: '123', email: 'test@example.com' },
      userProfile: null,
      signOut: mockSignOut,
      isAdmin: () => false
    })

    renderNavbar()
    
    expect(screen.getByText('test@example.com')).toBeInTheDocument()
  })

  test('shows admin menu when user is admin', () => {
    useAuth.mockReturnValue({
      user: { id: '123', email: 'admin@example.com' },
      userProfile: { full_name: 'Admin User', role: 'admin' },
      signOut: mockSignOut,
      isAdmin: () => true
    })

    renderNavbar()
    
    expect(screen.getByText('Admin')).toBeInTheDocument()
    expect(screen.getByText('Manage Users')).toBeInTheDocument()
    expect(screen.getByText('Manage Projects')).toBeInTheDocument()
  })

  test('does not show admin menu when user is not admin', () => {
    useAuth.mockReturnValue({
      user: { id: '123', email: 'user@example.com' },
      userProfile: { full_name: 'Regular User', role: 'tracker' },
      signOut: mockSignOut,
      isAdmin: () => false
    })

    renderNavbar()
    
    expect(screen.queryByText('Admin')).not.toBeInTheDocument()
    expect(screen.queryByText('Manage Users')).not.toBeInTheDocument()
    expect(screen.queryByText('Manage Projects')).not.toBeInTheDocument()
  })

  test('handles sign out correctly', async () => {
    useAuth.mockReturnValue({
      user: { id: '123', email: 'test@example.com' },
      userProfile: { full_name: 'Test User', role: 'tracker' },
      signOut: mockSignOut,
      isAdmin: () => false
    })

    renderNavbar()
    
    const signOutButton = screen.getByText('Sign Out')
    fireEvent.click(signOutButton)
    
    await waitFor(() => {
      expect(mockSignOut).toHaveBeenCalledTimes(1)
      expect(mockNavigate).toHaveBeenCalledWith('/login')
    })
  })

  test('toggles mobile menu', () => {
    useAuth.mockReturnValue({
      user: { id: '123', email: 'test@example.com' },
      userProfile: { full_name: 'Test User', role: 'tracker' },
      signOut: mockSignOut,
      isAdmin: () => false
    })

    renderNavbar()
    
    const menuButton = document.querySelector('.mobile-menu-btn')
    expect(screen.getByTestId('menu-icon')).toBeInTheDocument()
    
    fireEvent.click(menuButton)
    expect(screen.getByTestId('x-icon')).toBeInTheDocument()
    
    fireEvent.click(menuButton)
    expect(screen.getByTestId('menu-icon')).toBeInTheDocument()
  })

  test('closes mobile menu when nav link is clicked', () => {
    useAuth.mockReturnValue({
      user: { id: '123', email: 'test@example.com' },
      userProfile: { full_name: 'Test User', role: 'tracker' },
      signOut: mockSignOut,
      isAdmin: () => false
    })

    renderNavbar()
    
    const menuButton = document.querySelector('.mobile-menu-btn')
    fireEvent.click(menuButton) // Open menu
    
    const mobileMenuLinks = document.querySelectorAll('.mobile-menu a')
    fireEvent.click(mobileMenuLinks[0]) // Click first link
    
    expect(screen.getByTestId('menu-icon')).toBeInTheDocument() // Menu should be closed
  })

  test('has correct navigation links', () => {
    useAuth.mockReturnValue({
      user: { id: '123', email: 'test@example.com' },
      userProfile: { full_name: 'Test User', role: 'tracker' },
      signOut: mockSignOut,
      isAdmin: () => false
    })

    renderNavbar()
    
    const dashboardLink = screen.getByText('Dashboard').closest('a')
    const bugsLink = screen.getByText('Bugs').closest('a')
    const newBugLink = screen.getByText('New Bug').closest('a')
    const testCasesLink = screen.getByText('Test Cases').closest('a')
    const testRunsLink = screen.getByText('Test Runs').closest('a')
    const profileLink = screen.getByText('Profile').closest('a')
    
    expect(dashboardLink).toHaveAttribute('href', '/dashboard')
    expect(bugsLink).toHaveAttribute('href', '/bugs')
    expect(newBugLink).toHaveAttribute('href', '/bugs/new')
    expect(testCasesLink).toHaveAttribute('href', '/tests/cases')
    expect(testRunsLink).toHaveAttribute('href', '/tests/runs')
    expect(profileLink).toHaveAttribute('href', '/profile')
  })

  test('admin links have correct hrefs', () => {
    useAuth.mockReturnValue({
      user: { id: '123', email: 'admin@example.com' },
      userProfile: { full_name: 'Admin User', role: 'admin' },
      signOut: mockSignOut,
      isAdmin: () => true
    })

    renderNavbar()
    
    const manageUsersLink = screen.getByText('Manage Users').closest('a')
    const manageProjectsLink = screen.getByText('Manage Projects').closest('a')
    
    expect(manageUsersLink).toHaveAttribute('href', '/admin/users')
    expect(manageProjectsLink).toHaveAttribute('href', '/admin/projects')
  })

  test('renders all required icons', () => {
    useAuth.mockReturnValue({
      user: { id: '123', email: 'test@example.com' },
      userProfile: { full_name: 'Test User', role: 'tracker' },
      signOut: mockSignOut,
      isAdmin: () => false
    })

    renderNavbar()
    
    expect(screen.getByTestId('bug-icon')).toBeInTheDocument()
    expect(screen.getByTestId('home-icon')).toBeInTheDocument()
    expect(screen.getByTestId('plus-icon')).toBeInTheDocument()
    expect(screen.getByTestId('user-icon')).toBeInTheDocument()
    expect(screen.getByTestId('logout-icon')).toBeInTheDocument()
    expect(screen.getByTestId('menu-icon')).toBeInTheDocument()
    expect(screen.getByTestId('file-text-icon')).toBeInTheDocument()
    expect(screen.getByTestId('play-icon')).toBeInTheDocument()
  })

  test('has correct styling structure', () => {
    useAuth.mockReturnValue({
      user: { id: '123', email: 'test@example.com' },
      userProfile: { full_name: 'Test User', role: 'tracker' },
      signOut: mockSignOut,
      isAdmin: () => false
    })

    renderNavbar()
    
    const nav = document.querySelector('nav')
    expect(nav).toHaveStyle('position: sticky')
    expect(nav).toHaveStyle('top: 0')
    expect(nav).toHaveStyle('z-index: 100')
    
    expect(document.querySelector('.desktop-nav')).toBeInTheDocument()
    expect(document.querySelector('.mobile-menu-btn')).toBeInTheDocument()
  })

  test('mobile menu contains all navigation items for regular user', () => {
    useAuth.mockReturnValue({
      user: { id: '123', email: 'test@example.com' },
      userProfile: { full_name: 'Test User', role: 'tracker' },
      signOut: mockSignOut,
      isAdmin: () => false
    })

    renderNavbar()
    
    // Mobile menu is initially hidden but elements should exist
    const mobileMenu = document.querySelector('.mobile-menu')
    expect(mobileMenu).toBeInTheDocument()
    
    const mobileMenuLinks = mobileMenu.querySelectorAll('a')
    const mobileMenuButtons = mobileMenu.querySelectorAll('button')
    
    // Should have Dashboard, Bugs, Test Cases, Test Runs, New Bug, Profile links
    expect(mobileMenuLinks).toHaveLength(6)
    // Should have Sign Out button
    expect(mobileMenuButtons).toHaveLength(1)
  })

  test('mobile menu contains admin items for admin user', () => {
    useAuth.mockReturnValue({
      user: { id: '123', email: 'admin@example.com' },
      userProfile: { full_name: 'Admin User', role: 'admin' },
      signOut: mockSignOut,
      isAdmin: () => true
    })

    renderNavbar()
    
    const mobileMenu = document.querySelector('.mobile-menu')
    const mobileMenuLinks = mobileMenu.querySelectorAll('a')
    
    // Should have Dashboard, Bugs, Test Cases, Test Runs, New Bug, Manage Users, Manage Projects, Profile links
    expect(mobileMenuLinks).toHaveLength(8)
  })
})