import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { supabase, TABLES } from '../../config/supabase'
import LoadingSpinner from '../Common/LoadingSpinner'
import StatusBadge from '../Common/StatusBadge'
import { 
  Bug, 
  Plus, 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  Users,
  Calendar,
  FileText,
  Play,
  Target,
  Activity
} from 'lucide-react'
import { format } from 'date-fns'

const Dashboard = () => {
  const { userProfile, isAdmin } = useAuth()
  const [stats, setStats] = useState({
    totalBugs: 0,
    openBugs: 0,
    inProgressBugs: 0,
    resolvedBugs: 0,
    myBugs: 0,
    assignedToMe: 0,
    totalTestCases: 0,
    activeTestCases: 0,
    totalTestRuns: 0,
    activeTestRuns: 0
  })
  const [recentBugs, setRecentBugs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
    console.log('Dashboard mounted');
  }, [userProfile])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      
      // Fetch bug statistics
      const { data: allBugs, error: bugsError } = await supabase
        .from(TABLES.BUGS)
        .select(`
          *,
          reporter:reporter_id(full_name),
          assignee:assignee_id(full_name),
          project:project_id(name)
        `)

      if (bugsError) throw bugsError

      // Calculate statistics
      const totalBugs = allBugs.length
      const openBugs = allBugs.filter(bug => bug.status === 'open').length
      const inProgressBugs = allBugs.filter(bug => bug.status === 'in_progress').length
      const resolvedBugs = allBugs.filter(bug => bug.status === 'resolved').length
      const myBugs = allBugs.filter(bug => bug.reporter_id === userProfile?.id).length
      const assignedToMe = allBugs.filter(bug => bug.assignee_id === userProfile?.id).length

      // Fetch test case statistics
      const { data: allTestCases, error: testCasesError } = await supabase
        .from(TABLES.TEST_CASES)
        .select('*')

      if (testCasesError) throw testCasesError

      const totalTestCases = allTestCases.length
      const activeTestCases = allTestCases.filter(tc => tc.status === 'active').length

      // Fetch test run statistics
      const { data: allTestRuns, error: testRunsError } = await supabase
        .from(TABLES.TEST_RUNS)
        .select('*')

      if (testRunsError) throw testRunsError

      const totalTestRuns = allTestRuns.length
      const activeTestRuns = allTestRuns.filter(tr => tr.status === 'in_progress').length

      setStats({
        totalBugs,
        openBugs,
        inProgressBugs,
        resolvedBugs,
        myBugs,
        assignedToMe,
        totalTestCases,
        activeTestCases,
        totalTestRuns,
        activeTestRuns
      })

      // Get recent bugs (last 10)
      const recentBugsData = allBugs
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, 10)

      setRecentBugs(recentBugsData)

    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <LoadingSpinner message="Loading dashboard..." />
  }

  const StatCard = ({ title, value, icon: Icon, color, link }) => (
    <div className="card" style={{ 
      padding: '20px',
      background: `linear-gradient(135deg, ${color}15, ${color}05)`,
      border: `1px solid ${color}30`
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 style={{ 
            fontSize: '24px', 
            fontWeight: '700', 
            color: color,
            marginBottom: '4px'
          }}>
            {value}
          </h3>
          <p style={{ 
            color: '#666', 
            fontSize: '14px',
            margin: 0
          }}>
            {title}
          </p>
          {link && (
            <Link 
              to={link} 
              style={{ 
                color: color, 
                textDecoration: 'none',
                fontSize: '12px',
                fontWeight: '500',
                marginTop: '8px',
                display: 'inline-block'
              }}
            >
              View all →
            </Link>
          )}
        </div>
        <Icon size={32} color={color} style={{ opacity: 0.7 }} />
      </div>
    </div>
  )

  return (
    <div>
      {/* Welcome Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ 
          fontSize: '28px', 
          fontWeight: '700', 
          color: '#333',
          marginBottom: '8px'
        }}>
          Welcome back, {userProfile?.full_name}!
        </h1>
        <p style={{ color: '#666', fontSize: '16px' }}>
          Here's what's happening with your bug tracking and test management system.
        </p>
      </div>

      {/* Statistics Cards */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '20px',
        marginBottom: '32px'
      }}>
        <StatCard
          title="Total Bugs"
          value={stats.totalBugs}
          icon={Bug}
          color="#007bff"
          link="/bugs"
        />
        <StatCard
          title="Open Bugs"
          value={stats.openBugs}
          icon={AlertTriangle}
          color="#dc3545"
          link="/bugs?status=open"
        />
        <StatCard
          title="In Progress"
          value={stats.inProgressBugs}
          icon={Clock}
          color="#ffc107"
          link="/bugs?status=in_progress"
        />
        <StatCard
          title="Resolved"
          value={stats.resolvedBugs}
          icon={CheckCircle}
          color="#28a745"
          link="/bugs?status=resolved"
        />
        {!isAdmin() && (
          <>
            <StatCard
              title="Reported by Me"
              value={stats.myBugs}
              icon={TrendingUp}
              color="#6f42c1"
              link="/bugs?reporter=me"
            />
            <StatCard
              title="Assigned to Me"
              value={stats.assignedToMe}
              icon={Users}
              color="#fd7e14"
              link="/bugs?assignee=me"
            />
          </>
        )}
        
        {/* Test Management Statistics */}
        <StatCard
          title="Test Cases"
          value={stats.totalTestCases}
          icon={FileText}
          color="#17a2b8"
          link="/tests/cases"
        />
        <StatCard
          title="Active Test Cases"
          value={stats.activeTestCases}
          icon={Target}
          color="#20c997"
          link="/tests/cases?status=active"
        />
        <StatCard
          title="Test Runs"
          value={stats.totalTestRuns}
          icon={Play}
          color="#6610f2"
          link="/tests/runs"
        />
        <StatCard
          title="Active Test Runs"
          value={stats.activeTestRuns}
          icon={Activity}
          color="#e83e8c"
          link="/tests/runs?status=in_progress"
        />
      </div>

      {/* Quick Actions */}
      <div className="card" style={{ marginBottom: '32px' }}>
        <div className="card-header">
          <h2 className="card-title">Quick Actions</h2>
        </div>
        <div style={{ 
          display: 'flex', 
          gap: '16px',
          flexWrap: 'wrap'
        }}>
          <Link to="/bugs/new" className="btn btn-primary">
            <Plus size={16} />
            Report New Bug
          </Link>
          <Link to="/bugs" className="btn btn-secondary">
            <Bug size={16} />
            View All Bugs
          </Link>
          <Link to="/tests/cases/new" className="btn btn-info">
            <FileText size={16} />
            Create Test Case
          </Link>
          <Link to="/tests/runs/new" className="btn btn-info">
            <Play size={16} />
            Start Test Run
          </Link>
          <Link to="/tests/cases" className="btn btn-secondary">
            <Target size={16} />
            View Test Cases
          </Link>
          {isAdmin() && (
            <>
              <Link to="/admin/users" className="btn btn-secondary">
                <Users size={16} />
                Manage Users
              </Link>
              <Link to="/admin/projects" className="btn btn-secondary">
                <Calendar size={16} />
                Manage Projects
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Recent Bugs */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="card-title">Recent Bugs</h2>
            <Link to="/bugs" style={{ color: '#007bff', textDecoration: 'none' }}>
              View all →
            </Link>
          </div>
        </div>
        
        {recentBugs.length === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '40px',
            color: '#666'
          }}>
            <Bug size={48} style={{ opacity: 0.3, marginBottom: '16px' }} />
            <p>No bugs reported yet.</p>
            <Link to="/bugs/new" className="btn btn-primary" style={{ marginTop: '16px' }}>
              <Plus size={16} />
              Report First Bug
            </Link>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Reporter</th>
                  <th>Assignee</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {recentBugs.map((bug) => (
                  <tr key={bug.id}>
                    <td>
                      <Link 
                        to={`/bugs/${bug.id}`}
                        style={{ 
                          color: '#333', 
                          textDecoration: 'none',
                          fontWeight: '500'
                        }}
                      >
                        {bug.title}
                      </Link>
                    </td>
                    <td>
                      <StatusBadge status={bug.status} type="status" />
                    </td>
                    <td>
                      <StatusBadge status={bug.priority} type="priority" />
                    </td>
                    <td>{bug.reporter?.full_name || 'Unknown'}</td>
                    <td>{bug.assignee?.full_name || 'Unassigned'}</td>
                    <td className="text-muted text-small">
                      {format(new Date(bug.created_at), 'MMM dd, yyyy')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard