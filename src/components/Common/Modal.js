import React, { useEffect } from 'react'
import { X } from 'lucide-react'

const Modal = ({ isOpen, onClose, title, children, size = 'medium' }) => {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = 'unset'
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const getSizeStyle = (size) => {
    switch (size) {
      case 'small': return { maxWidth: '400px' }
      case 'medium': return { maxWidth: '600px' }
      case 'large': return { maxWidth: '800px' }
      case 'full': return { maxWidth: '95vw' }
      default: return { maxWidth: '600px' }
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal" 
        style={getSizeStyle(size)}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        <div className="modal-body">
          {children}
        </div>
      </div>
    </div>
  )
}

export default Modal