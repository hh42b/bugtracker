import React, { useState } from 'react'
import { RefreshCw, Check, AlertCircle, Info } from 'lucide-react'
import { syncBugStatuses } from '../../utils/syncBugStatus'

const SyncBugStatus = ({ onSyncComplete }) => {
  const [syncing, setSyncing] = useState(false)
  const [syncResult, setSyncResult] = useState(null)
  const [showDetails, setShowDetails] = useState(false)

  const handleSync = async () => {
    setSyncing(true)
    setSyncResult(null)
    
    try {
      const result = await syncBugStatuses()
      setSyncResult(result)
      
      // Notify parent component to refresh the bug list
      if (onSyncComplete && result.updates.length > 0) {
        onSyncComplete(result)
      }
      
      // Auto-hide success message after 5 seconds
      if (result.success && result.updates.length === 0) {
        setTimeout(() => setSyncResult(null), 5000)
      }
    } catch (error) {
      setSyncResult({
        success: false,
        error: error.message
      })
    } finally {
      setSyncing(false)
    }
  }

  return (
    <div className="inline-block">
      <button
        onClick={handleSync}
        disabled={syncing}
        className="inline-flex items-center px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        title="Sync bug statuses from Freely AI"
      >
        <RefreshCw className={`w-4 h-4 mr-2 ${syncing ? 'animate-spin' : ''}`} />
        {syncing ? 'Syncing...' : 'Sync with Freely'}
      </button>
      
      {syncResult && (
        <div className="mt-4">
          {syncResult.success ? (
            <div>
              {syncResult.updates.length > 0 ? (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-start">
                    <Check className="w-5 h-5 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-green-800 font-medium">
                        Successfully synced {syncResult.updates.length} bug{syncResult.updates.length !== 1 ? 's' : ''}
                      </p>
                      
                      <button
                        onClick={() => setShowDetails(!showDetails)}
                        className="text-green-600 hover:text-green-700 text-sm mt-2 underline"
                      >
                        {showDetails ? 'Hide' : 'Show'} details
                      </button>
                      
                      {showDetails && (
                        <div className="mt-3 space-y-2">
                          {syncResult.updates.map((update, index) => (
                            <div key={index} className="bg-white rounded p-2 text-sm">
                              <p className="font-medium text-gray-800">
                                Bug #{update.bugId}: {update.title}
                              </p>
                              <p className="text-gray-600">
                                Status: <span className="font-mono">{update.oldStatus}</span> → 
                                <span className="font-mono font-medium text-green-600"> {update.newStatus}</span>
                              </p>
                              <p className="text-gray-500 text-xs">
                                Freely status: {update.freelyStatus}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                      
                      {syncResult.errors.length > 0 && (
                        <div className="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded">
                          <p className="text-yellow-800 text-sm">
                            ⚠️ {syncResult.errors.length} error{syncResult.errors.length !== 1 ? 's' : ''} occurred during sync
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <Info className="w-5 h-5 text-blue-600 mr-2" />
                    <p className="text-blue-800">
                      All bugs are already up to date with Freely AI.
                    </p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start">
                <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 mr-2 flex-shrink-0" />
                <div>
                  <p className="text-red-800 font-medium">Sync failed</p>
                  <p className="text-red-600 text-sm mt-1">{syncResult.error}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default SyncBugStatus