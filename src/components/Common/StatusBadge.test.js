import React from 'react'
import { render, screen } from '@testing-library/react'
import StatusBadge from './StatusBadge'

describe('StatusBadge', () => {
  describe('default status type', () => {
    test('renders open status correctly', () => {
      render(<StatusBadge status="open" />)
      
      expect(screen.getByText('OPEN')).toBeInTheDocument()
      expect(screen.getByText('OPEN')).toHaveClass('badge', 'badge-open')
    })

    test('renders in_progress status correctly', () => {
      render(<StatusBadge status="in_progress" />)
      
      expect(screen.getByText('IN PROGRESS')).toBeInTheDocument()
      expect(screen.getByText('IN PROGRESS')).toHaveClass('badge', 'badge-in-progress')
    })

    test('renders resolved status correctly', () => {
      render(<StatusBadge status="resolved" />)
      
      expect(screen.getByText('RESOLVED')).toBeInTheDocument()
      expect(screen.getByText('RESOLVED')).toHaveClass('badge', 'badge-resolved')
    })

    test('renders closed status correctly', () => {
      render(<StatusBadge status="closed" />)
      
      expect(screen.getByText('CLOSED')).toBeInTheDocument()
      expect(screen.getByText('CLOSED')).toHaveClass('badge', 'badge-closed')
    })

    test('renders reopened status correctly', () => {
      render(<StatusBadge status="reopened" />)
      
      expect(screen.getByText('REOPENED')).toBeInTheDocument()
      expect(screen.getByText('REOPENED')).toHaveClass('badge', 'badge-reopened')
    })

    test('renders unknown status with default class', () => {
      render(<StatusBadge status="unknown" />)
      
      expect(screen.getByText('UNKNOWN')).toBeInTheDocument()
      expect(screen.getByText('UNKNOWN')).toHaveClass('badge', 'badge-open')
    })
  })

  describe('priority type', () => {
    test('renders low priority correctly', () => {
      render(<StatusBadge status="low" type="priority" />)
      
      expect(screen.getByText('LOW')).toBeInTheDocument()
      expect(screen.getByText('LOW')).toHaveClass('badge', 'badge-low')
    })

    test('renders medium priority correctly', () => {
      render(<StatusBadge status="medium" type="priority" />)
      
      expect(screen.getByText('MEDIUM')).toBeInTheDocument()
      expect(screen.getByText('MEDIUM')).toHaveClass('badge', 'badge-medium')
    })

    test('renders high priority correctly', () => {
      render(<StatusBadge status="high" type="priority" />)
      
      expect(screen.getByText('HIGH')).toBeInTheDocument()
      expect(screen.getByText('HIGH')).toHaveClass('badge', 'badge-high')
    })

    test('renders critical priority correctly', () => {
      render(<StatusBadge status="critical" type="priority" />)
      
      expect(screen.getByText('CRITICAL')).toBeInTheDocument()
      expect(screen.getByText('CRITICAL')).toHaveClass('badge', 'badge-critical')
    })

    test('renders unknown priority with default class', () => {
      render(<StatusBadge status="unknown" type="priority" />)
      
      expect(screen.getByText('UNKNOWN')).toBeInTheDocument()
      expect(screen.getByText('UNKNOWN')).toHaveClass('badge', 'badge-medium')
    })
  })

  describe('test_case_status type', () => {
    test('renders active test case status correctly', () => {
      render(<StatusBadge status="active" type="test_case_status" />)
      
      expect(screen.getByText('ACTIVE')).toBeInTheDocument()
      expect(screen.getByText('ACTIVE')).toHaveClass('badge', 'badge-resolved')
    })

    test('renders inactive test case status correctly', () => {
      render(<StatusBadge status="inactive" type="test_case_status" />)
      
      expect(screen.getByText('INACTIVE')).toBeInTheDocument()
      expect(screen.getByText('INACTIVE')).toHaveClass('badge', 'badge-closed')
    })

    test('renders deprecated test case status correctly', () => {
      render(<StatusBadge status="deprecated" type="test_case_status" />)
      
      expect(screen.getByText('DEPRECATED')).toBeInTheDocument()
      expect(screen.getByText('DEPRECATED')).toHaveClass('badge', 'badge-reopened')
    })
  })

  describe('test_run_status type', () => {
    test('renders planned test run status correctly', () => {
      render(<StatusBadge status="planned" type="test_run_status" />)
      
      expect(screen.getByText('PLANNED')).toBeInTheDocument()
      expect(screen.getByText('PLANNED')).toHaveClass('badge', 'badge-open')
    })

    test('renders in_progress test run status correctly', () => {
      render(<StatusBadge status="in_progress" type="test_run_status" />)
      
      expect(screen.getByText('IN PROGRESS')).toBeInTheDocument()
      expect(screen.getByText('IN PROGRESS')).toHaveClass('badge', 'badge-in-progress')
    })

    test('renders paused test run status correctly', () => {
      render(<StatusBadge status="paused" type="test_run_status" />)
      
      expect(screen.getByText('PAUSED')).toBeInTheDocument()
      expect(screen.getByText('PAUSED')).toHaveClass('badge', 'badge-reopened')
    })

    test('renders completed test run status correctly', () => {
      render(<StatusBadge status="completed" type="test_run_status" />)
      
      expect(screen.getByText('COMPLETED')).toBeInTheDocument()
      expect(screen.getByText('COMPLETED')).toHaveClass('badge', 'badge-resolved')
    })

    test('renders cancelled test run status correctly', () => {
      render(<StatusBadge status="cancelled" type="test_run_status" />)
      
      expect(screen.getByText('CANCELLED')).toBeInTheDocument()
      expect(screen.getByText('CANCELLED')).toHaveClass('badge', 'badge-closed')
    })
  })

  describe('test_execution_status type', () => {
    test('renders pending test execution status correctly', () => {
      render(<StatusBadge status="pending" type="test_execution_status" />)
      
      expect(screen.getByText('PENDING')).toBeInTheDocument()
      expect(screen.getByText('PENDING')).toHaveClass('badge', 'badge-open')
    })

    test('renders passed test execution status correctly', () => {
      render(<StatusBadge status="passed" type="test_execution_status" />)
      
      expect(screen.getByText('PASSED')).toBeInTheDocument()
      expect(screen.getByText('PASSED')).toHaveClass('badge', 'badge-resolved')
    })

    test('renders failed test execution status correctly', () => {
      render(<StatusBadge status="failed" type="test_execution_status" />)
      
      expect(screen.getByText('FAILED')).toBeInTheDocument()
      expect(screen.getByText('FAILED')).toHaveClass('badge', 'badge-critical')
    })

    test('renders blocked test execution status correctly', () => {
      render(<StatusBadge status="blocked" type="test_execution_status" />)
      
      expect(screen.getByText('BLOCKED')).toBeInTheDocument()
      expect(screen.getByText('BLOCKED')).toHaveClass('badge', 'badge-reopened')
    })
  })

  describe('formatting', () => {
    test('formats status with underscore correctly', () => {
      render(<StatusBadge status="test_status_example" />)
      
      expect(screen.getByText('TEST STATUS EXAMPLE')).toBeInTheDocument()
    })

    test('formats simple status correctly', () => {
      render(<StatusBadge status="simple" />)
      
      expect(screen.getByText('SIMPLE')).toBeInTheDocument()
    })

    test('handles empty status', () => {
      render(<StatusBadge status="" />)
      
      expect(screen.getByText('')).toBeInTheDocument()
    })
  })

  describe('unknown type fallback', () => {
    test('falls back to default class for unknown type', () => {
      render(<StatusBadge status="test" type="unknown_type" />)
      
      expect(screen.getByText('TEST')).toBeInTheDocument()
      expect(screen.getByText('TEST')).toHaveClass('badge', 'badge-open')
    })
  })
})