import React, { useState } from 'react'
import { Zap } from 'lucide-react'

const ZencoderButton = ({ bugId, bugStatus, onStatusUpdate }) => {
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleSendToZencoder = async () => {
    if (isLoading) return

    setIsLoading(true)
    setMessage('')

    try {
      const response = await fetch('/api/trigger-zencoder', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ bugId })
      })

      let data
      try {
        data = await response.json()
      } catch (jsonError) {
        // If response is not JSON, try to get text
        const textResponse = await response.text()
        console.error('Non-JSON response:', textResponse)
        throw new Error('Server returned invalid response')
      }

      if (response.ok) {
        setMessage('Bug sent to Zencoder Agent successfully!')
        if (onStatusUpdate) onStatusUpdate('in_progress')
      } else {
        setMessage(`Error: ${data.error || 'Unknown error'}`)
      }
    } catch (error) {
      setMessage(`Network error: ${error.message}`)
      console.error('Error sending to Zencoder:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // Only show for open bugs
  if (bugStatus !== 'open') {
    return null
  }

  return (
    <div style={{ marginTop: '16px' }}>
      <button
        onClick={handleSendToZencoder}
        disabled={isLoading}
        className="btn btn-primary"
        style={{
          backgroundColor: '#6f42c1',
          borderColor: '#6f42c1',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}
      >
        <Zap size={16} />
        {isLoading ? 'Sending...' : 'Send to Zencoder Agent'}
      </button>

      {message && (
        <div
          className={`alert ${message.includes('Error') ? 'alert-danger' : 'alert-success'}`}
          style={{ marginTop: '8px' }}
        >
          {message}
        </div>
      )}
    </div>
  )
}

export default ZencoderButton