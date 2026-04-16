import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { AgentState, AgentId, ParsedEmail, ProductRecommendation, ComplexityEstimate, DraftResponse } from '../../services/agents/types';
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

const urgencyColors = { low: '#00ff88', medium: '#ff9f1c', high: '#ef4444' } as const;

function ParserOutput({ data, hex }: { data: ParsedEmail; hex: string }) {
  return (
    <div className="mt-3 bg-dark-bg rounded-xl p-3 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-mono text-text-secondary">From</p>
          <p className="text-sm text-white truncate">{data.sender}</p>
        </div>
        <span
          className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider"
          style={{ color: urgencyColors[data.urgency], backgroundColor: urgencyColors[data.urgency] + '1A' }}
        >
          {data.urgency}
        </span>
      </div>
      <div>
        <p className="text-xs font-mono text-text-secondary">Subject</p>
        <p className="text-sm text-white">{data.subject}</p>
      </div>
      <div>
        <p className="text-xs font-mono text-text-secondary mb-1">Products ({data.products.length})</p>
        <div className="space-y-1">
          {data.products.map((p, i) => (
            <div key={i} className="flex items-center gap-2 text-xs">
              <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: hex }} />
              <span className="text-white">{p.name}</span>
              {p.quantity > 1 && <span className="text-text-secondary">×{p.quantity}</span>}
              {p.details && <span className="text-text-secondary truncate">— {p.details}</span>}
            </div>
          ))}
        </div>
      </div>
      {data.special_requests.length > 0 && (
        <div>
          <p className="text-xs font-mono text-text-secondary mb-1">Special Requests</p>
          {data.special_requests.map((r, i) => (
            <p key={i} className="text-xs text-white/70 pl-2 border-l border-white/10">{r}</p>
          ))}
        </div>
      )}
      <p className="text-xs text-text-secondary italic">{data.summary}</p>
    </div>
  );
}

function SpecialistOutput({ data, hex }: { data: ProductRecommendation; hex: string }) {
  return (
    <div className="mt-3 bg-dark-bg rounded-xl p-3 space-y-3 max-h-[300px] overflow-y-auto">
      {data.recommendations.map((rec, i) => (
        <div key={i} className="space-y-1.5 pb-3 border-b border-white/[0.06] last:border-0 last:pb-0">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: hex }} />
            <span className="text-sm text-white font-medium">{rec.product_name}</span>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 pl-3.5 text-xs">
            <div>
              <span className="text-text-secondary">Type: </span>
              <span className="text-white/80">{rec.case_type}</span>
            </div>
            <div>
              <span className="text-text-secondary">Material: </span>
              <span className="text-white/80">{rec.material}</span>
            </div>
            <div>
              <span className="text-text-secondary">Foam: </span>
              <span className="text-white/80">{rec.foam_type}</span>
            </div>
            <div>
              <span className="text-text-secondary">Hardware: </span>
              <span className="text-white/80">{rec.hardware}</span>
            </div>
            {rec.ip_rating && (
              <div>
                <span className="text-text-secondary">IP Rating: </span>
                <span className="text-white/80">{rec.ip_rating}</span>
              </div>
            )}
            {rec.estimated_dimensions && (
              <div>
                <span className="text-text-secondary">Size: </span>
                <span className="text-white/80">{rec.estimated_dimensions}</span>
              </div>
            )}
          </div>
        </div>
      ))}
      {data.notes && (
        <p className="text-xs text-text-secondary italic pt-1">{data.notes}</p>
      )}
    </div>
  );
}

function EstimatorOutput({ data }: { data: ComplexityEstimate }) {
  return (
    <div className="mt-3 bg-dark-bg rounded-xl p-3 space-y-3">
      <div className="flex items-center gap-4">
        <div className="flex flex-col items-center gap-1">
          <span className="text-xs font-mono text-text-secondary">Confidence</span>
          <ConfidenceRing score={data.confidence_score} />
        </div>
        <div className="flex-1 space-y-2">
          <span className="text-xs font-mono text-text-secondary block">Complexity</span>
          <ComplexityGauge score={data.complexity_score} />
          <div className="flex gap-3 mt-2 text-xs font-mono text-text-secondary">
            <span>Build: {data.build_time_days}d</span>
            <span className="px-1.5 py-0.5 rounded bg-white/[0.06] text-white/80 uppercase text-[10px] tracking-wider">{data.cost_tier}</span>
          </div>
        </div>
      </div>
      {data.factors.length > 0 && (
        <div className="pt-2 border-t border-white/[0.06]">
          <p className="text-xs font-mono text-text-secondary mb-1">Factors</p>
          <div className="flex flex-wrap gap-1.5">
            {data.factors.map((f, i) => (
              <span key={i} className="px-2 py-0.5 rounded-full bg-white/[0.06] text-[10px] text-white/70">{f}</span>
            ))}
          </div>
        </div>
      )}
      {data.summary && <p className="text-xs text-text-secondary italic">{data.summary}</p>}
    </div>
  );
}

function DrafterOutput({ data, hex }: { data: DraftResponse; hex: string }) {
  return (
    <div className="mt-3 bg-dark-bg rounded-xl p-3 space-y-3 max-h-[300px] overflow-y-auto">
      <div>
        <p className="text-xs font-mono text-text-secondary">Subject</p>
        <p className="text-sm text-white">{data.email_subject}</p>
      </div>
      <div className="text-xs text-white/80 whitespace-pre-wrap leading-relaxed">
        <TypingText text={data.email_body} />
      </div>
      {data.key_points.length > 0 && (
        <div className="pt-2 border-t border-white/[0.06]">
          <p className="text-xs font-mono text-text-secondary mb-1">Key Points</p>
          {data.key_points.map((p, i) => (
            <div key={i} className="flex items-start gap-2 text-xs text-white/70">
              <span className="w-1 h-1 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: hex }} />
              {p}
            </div>
          ))}
        </div>
      )}
      {data.follow_up_actions.length > 0 && (
        <div className="pt-2 border-t border-white/[0.06]">
          <p className="text-xs font-mono text-text-secondary mb-1">Follow-up</p>
          {data.follow_up_actions.map((a, i) => (
            <p key={i} className="text-xs text-white/60 pl-2 border-l border-white/10">{a}</p>
          ))}
        </div>
      )}
      <div className="flex items-center gap-2 text-[10px] font-mono text-text-secondary pt-1">
        <span>Tone: {data.tone}</span>
      </div>
    </div>
  );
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
                {agent.id === 'parser' ? (
                  <ParserOutput data={agent.output as ParsedEmail} hex={hex} />
                ) : agent.id === 'specialist' ? (
                  <SpecialistOutput data={agent.output as ProductRecommendation} hex={hex} />
                ) : agent.id === 'estimator' ? (
                  <EstimatorOutput data={agent.output as ComplexityEstimate} />
                ) : agent.id === 'drafter' ? (
                  <DrafterOutput data={agent.output as DraftResponse} hex={hex} />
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
