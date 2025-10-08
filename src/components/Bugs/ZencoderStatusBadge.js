import React, { useState, useEffect } from 'react'
import { Brain, Loader } from 'lucide-react'
import { getZencoderAnalysis, formatConfidence } from '../../utils/zencoderAnalysis'
import './ZencoderStatusBadge.css'

const ZencoderStatusBadge = ({ bugId }) => {
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAnalysis()
  }, [bugId])

  const loadAnalysis = async () => {
    try {
      const data = await getZencoderAnalysis(bugId)
      setAnalysis(data?.analysis)
    } catch (error) {
      console.error('Error loading analysis badge:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <span className="zencoder-badge loading">
        <Loader size={12} className="spinner" />
        Loading...
      </span>
    )
  }

  if (!analysis) {
    return (
      <span className="zencoder-badge pending">
        ⏳ Pending
      </span>
    )
  }

  const confidence = analysis.confidence
  const badgeClass = confidence >= 0.8 ? 'high' : confidence >= 0.5 ? 'medium' : 'low'

  return (
    <span className={`zencoder-badge analyzed ${badgeClass}`}>
      <Brain size={12} />
      {formatConfidence(confidence)}
      {analysis.category && (
        <span className="category-tag">{analysis.category}</span>
      )}
    </span>
  )
}

export default ZencoderStatusBadge