import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Modal from './Modal'

// Mock lucide-react
jest.mock('lucide-react', () => ({
  X: ({ size }) => <span data-testid="close-icon" data-size={size}>×</span>
}))

describe('Modal', () => {
  const mockOnClose = jest.fn()
  const defaultProps = {
    isOpen: true,
    onClose: mockOnClose,
    title: 'Test Modal',
    children: <div>Modal content</div>
  }

  beforeEach(() => {
    mockOnClose.mockClear()
    // Reset body overflow style before each test
    document.body.style.overflow = 'unset'
  })

  test('renders when isOpen is true', () => {
    render(<Modal {...defaultProps} />)
    
    expect(screen.getByText('Test Modal')).toBeInTheDocument()
    expect(screen.getByText('Modal content')).toBeInTheDocument()
    expect(document.querySelector('.modal-overlay')).toBeInTheDocument()
    expect(document.querySelector('.modal')).toBeInTheDocument()
  })

  test('does not render when isOpen is false', () => {
    render(<Modal {...defaultProps} isOpen={false} />)
    
    expect(screen.queryByText('Test Modal')).not.toBeInTheDocument()
    expect(screen.queryByText('Modal content')).not.toBeInTheDocument()
    expect(document.querySelector('.modal-overlay')).not.toBeInTheDocument()
  })

  test('calls onClose when close button is clicked', () => {
    render(<Modal {...defaultProps} />)
    
    const closeButton = document.querySelector('.close-btn')
    fireEvent.click(closeButton)
    
    expect(mockOnClose).toHaveBeenCalledTimes(1)
  })

  test('calls onClose when overlay is clicked', () => {
    render(<Modal {...defaultProps} />)
    
    const overlay = document.querySelector('.modal-overlay')
    fireEvent.click(overlay)
    
    expect(mockOnClose).toHaveBeenCalledTimes(1)
  })

  test('does not call onClose when modal content is clicked', () => {
    render(<Modal {...defaultProps} />)
    
    const modal = document.querySelector('.modal')
    fireEvent.click(modal)
    
    expect(mockOnClose).not.toHaveBeenCalled()
  })

  test('calls onClose when Escape key is pressed', async () => {
    const user = userEvent.setup()
    render(<Modal {...defaultProps} />)
    
    await user.keyboard('{Escape}')
    
    expect(mockOnClose).toHaveBeenCalledTimes(1)
  })

  test('does not call onClose for other keys', async () => {
    const user = userEvent.setup()
    render(<Modal {...defaultProps} />)
    
    await user.keyboard('{Enter}')
    await user.keyboard('{Space}')
    
    expect(mockOnClose).not.toHaveBeenCalled()
  })

  test('sets body overflow to hidden when open', () => {
    render(<Modal {...defaultProps} />)
    
    expect(document.body.style.overflow).toBe('hidden')
  })

  test('resets body overflow when closed', () => {
    const { rerender } = render(<Modal {...defaultProps} />)
    expect(document.body.style.overflow).toBe('hidden')
    
    rerender(<Modal {...defaultProps} isOpen={false} />)
    expect(document.body.style.overflow).toBe('unset')
  })

  test('cleans up event listeners and body style on unmount', () => {
    const { unmount } = render(<Modal {...defaultProps} />)
    expect(document.body.style.overflow).toBe('hidden')
    
    unmount()
    expect(document.body.style.overflow).toBe('unset')
  })

  describe('size variants', () => {
    test('applies medium size by default', () => {
      render(<Modal {...defaultProps} />)
      
      const modal = document.querySelector('.modal')
      expect(modal).toHaveStyle('max-width: 600px')
    })

    test('applies small size correctly', () => {
      render(<Modal {...defaultProps} size="small" />)
      
      const modal = document.querySelector('.modal')
      expect(modal).toHaveStyle('max-width: 400px')
    })

    test('applies medium size correctly', () => {
      render(<Modal {...defaultProps} size="medium" />)
      
      const modal = document.querySelector('.modal')
      expect(modal).toHaveStyle('max-width: 600px')
    })

    test('applies large size correctly', () => {
      render(<Modal {...defaultProps} size="large" />)
      
      const modal = document.querySelector('.modal')
      expect(modal).toHaveStyle('max-width: 800px')
    })

    test('applies full size correctly', () => {
      render(<Modal {...defaultProps} size="full" />)
      
      const modal = document.querySelector('.modal')
      expect(modal).toHaveStyle('max-width: 95vw')
    })

    test('falls back to medium size for unknown size', () => {
      render(<Modal {...defaultProps} size="unknown" />)
      
      const modal = document.querySelector('.modal')
      expect(modal).toHaveStyle('max-width: 600px')
    })
  })

  test('renders title correctly', () => {
    render(<Modal {...defaultProps} title="Custom Title" />)
    
    expect(screen.getByText('Custom Title')).toBeInTheDocument()
    expect(screen.getByText('Custom Title')).toHaveClass('modal-title')
  })

  test('renders children content', () => {
    const customChildren = (
      <div>
        <p>Custom paragraph</p>
        <button>Custom button</button>
      </div>
    )
    
    render(<Modal {...defaultProps}>{customChildren}</Modal>)
    
    expect(screen.getByText('Custom paragraph')).toBeInTheDocument()
    expect(screen.getByText('Custom button')).toBeInTheDocument()
  })

  test('renders close icon with correct size', () => {
    render(<Modal {...defaultProps} />)
    
    const closeIcon = screen.getByTestId('close-icon')
    expect(closeIcon).toBeInTheDocument()
    expect(closeIcon).toHaveAttribute('data-size', '20')
  })

  test('has correct CSS structure', () => {
    render(<Modal {...defaultProps} />)
    
    expect(document.querySelector('.modal-overlay')).toBeInTheDocument()
    expect(document.querySelector('.modal')).toBeInTheDocument()
    expect(document.querySelector('.modal-header')).toBeInTheDocument()
    expect(document.querySelector('.modal-title')).toBeInTheDocument()
    expect(document.querySelector('.close-btn')).toBeInTheDocument()
    expect(document.querySelector('.modal-body')).toBeInTheDocument()
  })

  test('does not add escape listener when closed', async () => {
    const user = userEvent.setup()
    render(<Modal {...defaultProps} isOpen={false} />)
    
    await user.keyboard('{Escape}')
    
    expect(mockOnClose).not.toHaveBeenCalled()
  })
})