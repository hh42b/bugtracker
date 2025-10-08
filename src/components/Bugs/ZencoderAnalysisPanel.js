import React, { useState, useEffect } from 'react'
import { 
  Brain, 
  TrendingUp, 
  AlertCircle, 
  Lightbulb, 
  FileText, 
  Shield, 
  TestTube, 
  Clock,
  ChevronDown,
  ChevronUp,
  Loader
} from 'lucide-react'
import { getZencoderAnalysis, getZencoderActions, formatConfidence, getConfidenceColor } from '../../utils/zencoderAnalysis'
import './ZencoderAnalysisPanel.css'

const ZencoderAnalysisPanel = ({ bugId }) => {
  const [analysis, setAnalysis] = useState(null)
  const [actions, setActions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showPrompt, setShowPrompt] = useState(false)

  useEffect(() => {
    loadAnalysisData()
  }, [bugId])

  const loadAnalysisData = async () => {
    try {
      setLoading(true)
      setError(null)

      const data = await getZencoderAnalysis(bugId)
      
      if (data) {
        setAnalysis(data.analysis)
        
        // Fetch actions if analysis exists
        if (data.bugReportId) {
          const actionsData = await getZencoderActions(data.bugReportId)
          setActions(actionsData)
        }
      } else {
        setAnalysis(null)
      }
    } catch (err) {
      console.error('Error loading analysis:', err)
      setError('Failed to load Zencoder analysis')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="zencoder-panel loading">
        <Loader className="spinner" size={24} />
        <span>Loading Zencoder analysis...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="zencoder-panel error">
        <AlertCircle size={20} />
        <span>{error}</span>
      </div>
    )
  }

  if (!analysis) {
    return (
      <div className="zencoder-panel pending">
        <div className="pending-icon">⏳</div>
        <div>
          <strong>Zencoder Analysis Pending</strong>
          <p>Analysis usually completes within 2-5 minutes after bug creation.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="zencoder-panel">
      <div className="panel-header">
        <h3>
          <Brain size={20} />
          Zencoder AI Analysis
        </h3>
        <div className="analysis-timestamp">
          <Clock size={14} />
          {new Date(analysis.analyzedAt).toLocaleString()}
        </div>
      </div>

      {/* Confidence & Category */}
      <div className="analysis-metrics">
        <div className="metric confidence-metric">
          <label>
            <TrendingUp size={16} />
            Confidence
          </label>
          <div className={`confidence-bar confidence-${getConfidenceColor(analysis.confidence)}`}>
            <div 
              className="confidence-fill" 
              style={{ width: `${analysis.confidence * 100}%` }}
            >
              {formatConfidence(analysis.confidence)}
            </div>
          </div>
        </div>

        <div className="metric category-metric">
          <label>Category</label>
          <span className="category-badge">{analysis.category || 'General'}</span>
        </div>

        {analysis.requiresReview && (
          <div className="review-warning">
            <AlertCircle size={16} />
            Manual review recommended
          </div>
        )}
      </div>

      {/* Root Causes */}
      {analysis.rootCauses && analysis.rootCauses.length > 0 && (
        <div className="analysis-section root-causes">
          <h4>
            <AlertCircle size={18} />
            Root Causes
          </h4>
          <ul>
            {analysis.rootCauses.map((cause, idx) => (
              <li key={idx}>{cause}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Recommendations */}
      {analysis.recommendations && Object.keys(analysis.recommendations).length > 0 && (
        <div className="analysis-section recommendations">
          <h4>
            <Lightbulb size={18} />
            Recommendations
          </h4>

          {analysis.recommendations.immediate_actions && analysis.recommendations.immediate_actions.length > 0 && (
            <div className="subsection">
              <h5>Immediate Actions:</h5>
              <ul>
                {analysis.recommendations.immediate_actions.map((action, idx) => (
                  <li key={idx}>{action}</li>
                ))}
              </ul>
            </div>
          )}

          {analysis.recommendations.files_to_check && analysis.recommendations.files_to_check.length > 0 && (
            <div className="subsection">
              <h5>
                <FileText size={14} />
                Files to Check:
              </h5>
              <ul className="file-list">
                {analysis.recommendations.files_to_check.map((file, idx) => (
                  <li key={idx}>
                    <code>{file}</code>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {analysis.recommendations.prevention_steps && analysis.recommendations.prevention_steps.length > 0 && (
            <div className="subsection">
              <h5>
                <Shield size={14} />
                Prevention Steps:
              </h5>
              <ul>
                {analysis.recommendations.prevention_steps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Testing Strategy */}
      {analysis.testingStrategy && analysis.testingStrategy.length > 0 && (
        <div className="analysis-section testing-strategy">
          <h4>
            <TestTube size={18} />
            Testing Strategy
          </h4>
          <ul>
            {analysis.testingStrategy.map((test, idx) => (
              <li key={idx}>{test}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Actions Timeline */}
      {actions.length > 0 && (
        <div className="analysis-section actions-timeline">
          <h4>
            <Clock size={18} />
            Actions Logged ({actions.length})
          </h4>
          <div className="timeline">
            {actions.map((action) => (
              <div key={action.id} className={`timeline-item status-${action.status}`}>
                <div className="timeline-dot"></div>
                <div className="timeline-content">
                  <div className="timeline-header">
                    <span className="action-type">{action.action_type}</span>
                    <span className={`action-status status-${action.status}`}>
                      {action.status}
                    </span>
                  </div>
                  <p className="action-description">{action.description}</p>
                  <small className="action-time">
                    {new Date(action.created_at).toLocaleString()}
                  </small>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Zencoder Prompt (Expandable) */}
      {analysis.prompt && (
        <div className="analysis-section prompt-section">
          <button 
            className="prompt-toggle"
            onClick={() => setShowPrompt(!showPrompt)}
          >
            <FileText size={16} />
            Zencoder Prompt Details
            {showPrompt ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          {showPrompt && (
            <pre className="prompt-content">{analysis.prompt}</pre>
          )}
        </div>
      )}
    </div>
  )
}

export default ZencoderAnalysisPanel