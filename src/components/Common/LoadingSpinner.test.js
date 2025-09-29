import React from 'react'
import { render, screen } from '@testing-library/react'
import LoadingSpinner from './LoadingSpinner'

describe('LoadingSpinner', () => {
  test('renders with default message', () => {
    render(<LoadingSpinner />)
    
    expect(screen.getByText('Loading...')).toBeInTheDocument()
    expect(document.querySelector('.loading')).toBeInTheDocument()
    expect(document.querySelector('.spinner')).toBeInTheDocument()
  })

  test('renders with custom message', () => {
    const customMessage = 'Please wait while we fetch your data'
    render(<LoadingSpinner message={customMessage} />)
    
    expect(screen.getByText(customMessage)).toBeInTheDocument()
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
  })

  test('renders with empty string message', () => {
    render(<LoadingSpinner message="" />)
    
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
    expect(document.querySelector('.loading')).toBeInTheDocument()
    expect(document.querySelector('.spinner')).toBeInTheDocument()
  })

  test('has correct CSS structure', () => {
    render(<LoadingSpinner message="Test message" />)
    
    const loadingDiv = document.querySelector('.loading')
    const spinnerDiv = document.querySelector('.spinner')
    const messageElement = screen.getByText('Test message')
    
    expect(loadingDiv).toBeInTheDocument()
    expect(spinnerDiv).toBeInTheDocument()
    expect(messageElement).toHaveStyle('margin-top: 16px')
    expect(messageElement).toHaveStyle('color: #666')
  })

  test('renders multiple instances independently', () => {
    const { rerender } = render(<LoadingSpinner message="First spinner" />)
    expect(screen.getByText('First spinner')).toBeInTheDocument()
    
    rerender(
      <div>
        <LoadingSpinner message="Spinner 1" />
        <LoadingSpinner message="Spinner 2" />
      </div>
    )
    
    expect(screen.getByText('Spinner 1')).toBeInTheDocument()
    expect(screen.getByText('Spinner 2')).toBeInTheDocument()
    expect(document.querySelectorAll('.loading')).toHaveLength(2)
    expect(document.querySelectorAll('.spinner')).toHaveLength(2)
  })
})