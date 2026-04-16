import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { AgentState, AgentId, ComplexityEstimate, DraftResponse } from '../../services/agents/types';
import { AnimatedCheckmark } from './AnimatedCheckmark';
import { ConfidenceRing } from './ConfidenceRing';
import { ComplexityGauge } from './ComplexityGauge';
import { TypingText } from './TypingText';
import { useReducedMotion, useIsMobile } from '../../hooks/useReducedMotion';

interface AgentCardProps {
  agent: AgentState;
  index: number;
  onRetry: (index: number) => void;
}

export const ACCENT_HEX: Record<AgentId, string> = {
  parser: '#00e5ff',
  specialist: '#a855f7',
  estimator: '#ff9f1c',
  drafter: '#00ff88',
};

const cardVariants = {
  waiting: { opacity: 0.5, scale: 1 },
  processing: { opacity: 1, scale: 1 },
  complete: { opacity: 1, scale: 1 },
  error: { opacity: 1, scale: 1 },
};

function getBorderClass(status: AgentState['status'], hex: string) {
  switch (status) {
    case 'waiting':
      return { className: 'border-white/[0.03]', style: undefined };
    case 'processing':
      return { className: '', style: { borderColor: hex + '80' } };
    case 'complete':
      return { className: '', style: { borderColor: hex + '4D' } };
    case 'error':
      return { className: 'border-red-500/50', style: undefined };
  }
}

export function AgentCard({ agent, index, onRetry }: AgentCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [showScanline, setShowScanline] = useState(false);
  const [prevStatus, setPrevStatus] = useState(agent.status);
  const reducedMotion = useReducedMotion();
  const isMobile = useIsMobile();
  const hex = ACCENT_HEX[agent.id];
  const border = getBorderClass(agent.status, hex);
  const skipEffects = reducedMotion || isMobile;

  // Track status transition for scanline trigger
  useEffect(() => {
    if (agent.status === 'complete' && prevStatus !== 'complete') {
      if (!skipEffects) {
        setShowScanline(true);
        const timer = setTimeout(() => setShowScanline(false), 700);
        return () => clearTimeout(timer);
      }
    }
    setPrevStatus(agent.status);
  }, [agent.status, prevStatus, skipEffects]);

  // Auto-expand on complete
  useEffect(() => {
    if (agent.status === 'complete' && agent.output != null) {
      setExpanded(true);
    }
  }, [agent.status, agent.output]);

  const elapsed =
    agent.startTime && agent.endTime
      ? ((agent.endTime - agent.startTime) / 1000).toFixed(1)
      : null;

  // Processing glow styles
  const isProcessing = agent.status === 'processing';
  const isError = agent.status === 'error';
  const glowClass = isProcessing && !skipEffects ? 'animate-pulse-glow' : '';
  const shakeClass = isError ? 'animate-shake' : '';

  const glowStyle: React.CSSProperties =
    isProcessing && !skipEffects
      ? { '--glow-color': hex + '40' } as React.CSSProperties
      : isError
        ? { '--glow-color': 'rgba(239,68,68,0.3)' } as React.CSSProperties
        : {};

  return (
    <motion.div
      variants={cardVariants}
      animate={agent.status}
      transition={{ type: 'tween', duration: 0.3 }}
      className={`relative overflow-hidden bg-dark-surface/80 backdrop-blur-xl rounded-2xl border p-4 ${border.className} ${glowClass} ${shakeClass}`}
      style={{ ...border.style, ...glowStyle }}
    >
      {/* Scanline sweep on completion */}
      {showScanline && (
        <div
          className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl"
          aria-hidden="true"
        >
          <div
            className="absolute inset-x-0 h-[2px] animate-scanline"
            style={{
              background: `linear-gradient(90deg, transparent, ${hex}, transparent)`,
              boxShadow: `0 0 12px 2px ${hex}60`,
            }}
          />
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm font-bold text-white">
            {agent.name}
          </span>
          {agent.status === 'complete' && (
            <AnimatedCheckmark color={hex} size={20} />
          )}
          <span className="text-text-secondary text-xs font-sans">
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

      {/* Output toggle + animated expand */}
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
          <AnimatePresence>
            {expanded && (
              <motion.div
                key="output"
                initial={
                  skipEffects
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        y: -10,
                        scale: 0.95,
                        filter: 'brightness(2) saturate(0)',
                      }
                }
                animate={
                  skipEffects
                    ? { opacity: 1 }
                    : {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        filter: 'brightness(1) saturate(1)',
                      }
                }
                exit={{ opacity: 0, y: -10 }}
                transition={
                  skipEffects
                    ? { duration: 0.15 }
                    : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
                }
              >
                {agent.id === 'estimator' ? (
                  <div className="mt-3 bg-dark-bg rounded-xl p-3">
                    <div className="flex items-center gap-4">
                      <div className="flex flex-col items-center gap-1">
                        <span className="text-xs font-mono text-text-secondary">Confidence</span>
                        <ConfidenceRing score={(agent.output as ComplexityEstimate).confidence_score} />
                      </div>
                      <div className="flex-1 space-y-2">
                        <span className="text-xs font-mono text-text-secondary block">Complexity</span>
                        <ComplexityGauge score={(agent.output as ComplexityEstimate).complexity_score} />
                        <div className="flex gap-3 mt-2 text-xs font-mono text-text-secondary">
                          <span>Build: {(agent.output as ComplexityEstimate).build_time_days}d</span>
                          <span>Tier: {(agent.output as ComplexityEstimate).cost_tier}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : agent.id === 'drafter' ? (
                  <div className="mt-3 bg-dark-bg rounded-xl p-3 text-xs font-mono text-text-secondary max-h-[300px] overflow-y-auto whitespace-pre-wrap">
                    <TypingText text={(agent.output as DraftResponse).email_body} />
                  </div>
                ) : (
                  <pre className="mt-3 bg-dark-bg rounded-xl p-3 text-xs font-mono text-text-secondary overflow-x-auto max-h-[300px] overflow-y-auto">
                    {JSON.stringify(agent.output, null, 2)}
                  </pre>
                )}
              </motion.div>
            )}
          </AnimatePresence>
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
    </motion.div>
  );
}
