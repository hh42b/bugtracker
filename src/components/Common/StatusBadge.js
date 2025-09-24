import React from 'react'

const StatusBadge = ({ status, type = 'status' }) => {
  const getStatusClass = (status, type) => {
    if (type === 'status') {
      switch (status) {
        case 'open':
          return 'badge-open'
        case 'in_progress':
          return 'badge-in-progress'
        case 'resolved':
          return 'badge-resolved'
        case 'closed':
          return 'badge-closed'
        case 'reopened':
          return 'badge-reopened'
        default:
          return 'badge-open'
      }
    } else if (type === 'priority') {
      switch (status) {
        case 'low':
          return 'badge-low'
        case 'medium':
          return 'badge-medium'
        case 'high':
          return 'badge-high'
        case 'critical':
          return 'badge-critical'
        default:
          return 'badge-medium'
      }
    } else if (type === 'test_case_status') {
      switch (status) {
        case 'active':
          return 'badge-resolved'
        case 'inactive':
          return 'badge-closed'
        case 'deprecated':
          return 'badge-reopened'
        default:
          return 'badge-open'
      }
    } else if (type === 'test_run_status') {
      switch (status) {
        case 'planned':
          return 'badge-open'
        case 'in_progress':
          return 'badge-in-progress'
        case 'paused':
          return 'badge-reopened'
        case 'completed':
          return 'badge-resolved'
        case 'cancelled':
          return 'badge-closed'
        default:
          return 'badge-open'
      }
    } else if (type === 'test_execution_status') {
      switch (status) {
        case 'pending':
          return 'badge-open'
        case 'passed':
          return 'badge-resolved'
        case 'failed':
          return 'badge-critical'
        case 'blocked':
          return 'badge-reopened'
        default:
          return 'badge-open'
      }
    }
    return 'badge-open'
  }

  const formatStatus = (status) => {
    return status.replace('_', ' ').toUpperCase()
  }

  return (
    <span className={`badge ${getStatusClass(status, type)}`}>
      {formatStatus(status)}
    </span>
  )
}

export default StatusBadge