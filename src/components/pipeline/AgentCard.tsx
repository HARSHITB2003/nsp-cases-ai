import { useState } from 'react'
import type { AgentState, AgentId } from '../../services/agents/types'

interface AgentCardProps {
  agent: AgentState
  index: number
  onRetry: (index: number) => void
}

const ACCENT_HEX: Record<AgentId, string> = {
  parser: '#00e5ff',
  specialist: '#a855f7',
  estimator: '#ff9f1c',
  drafter: '#00ff88',
}

function getBorderStyle(status: AgentState['status'], hex: string) {
  switch (status) {
    case 'waiting':
      return { className: 'border-white/[0.06]' }
    case 'processing':
      return { style: { borderColor: hex + '80' } }
    case 'complete':
      return { style: { borderColor: hex + '4D' } }
    case 'error':
      return { className: 'border-red-500/50' }
  }
}

export function AgentCard({ agent, index, onRetry }: AgentCardProps) {
  const [expanded, setExpanded] = useState(false)
  const hex = ACCENT_HEX[agent.id]
  const border = getBorderStyle(agent.status, hex)

  const elapsed =
    agent.startTime && agent.endTime
      ? ((agent.endTime - agent.startTime) / 1000).toFixed(1)
      : null

  return (
    <div
      className={`bg-dark-surface/80 backdrop-blur-xl rounded-2xl border p-4 ${border.className ?? ''}`}
      style={border.style}
    >
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <span className="font-mono text-sm font-bold text-white">
            {agent.name}
          </span>
          <span className="ml-2 text-text-secondary text-xs font-sans">
            {agent.role}
          </span>
        </div>
        <div className="text-xs font-mono shrink-0 ml-4">
          {agent.status === 'waiting' && (
            <span className="text-text-secondary">Waiting</span>
          )}
          {agent.status === 'processing' && (
            <span style={{ color: hex }}>Processing...</span>
          )}
          {agent.status === 'complete' && (
            <span style={{ color: hex }}>
              Complete{elapsed ? ` ${elapsed}s` : ''}
            </span>
          )}
          {agent.status === 'error' && (
            <span className="text-red-400">Error</span>
          )}
        </div>
      </div>

      {/* Output toggle */}
      {agent.status === 'complete' && agent.output != null && (
        <>
          <button
            type="button"
            onClick={() => setExpanded(prev => !prev)}
            className="mt-2 text-xs font-mono cursor-pointer hover:underline"
            style={{ color: hex }}
          >
            {expanded ? 'Hide Output' : 'Show Output'}
          </button>
          {expanded && (
            <pre className="mt-3 bg-dark-bg rounded-xl p-3 text-xs font-mono text-text-secondary overflow-x-auto max-h-[300px] overflow-y-auto">
              {JSON.stringify(agent.output, null, 2)}
            </pre>
          )}
        </>
      )}

      {/* Error state */}
      {agent.status === 'error' && (
        <>
          <p className="mt-2 text-red-400 text-xs font-sans">{agent.error}</p>
          <button
            type="button"
            onClick={() => onRetry(index)}
            className="mt-2 px-3 py-1 text-xs font-mono rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
          >
            Retry
          </button>
        </>
      )}
    </div>
  )
}
