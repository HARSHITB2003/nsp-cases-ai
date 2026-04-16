import { useEffect, useState } from 'react';
import { usePipelineStore } from '../../store/pipeline-store';
import { AgentCard, ACCENT_HEX } from './AgentCard';
import { ParticleStream } from './ParticleStream';

export function PipelinePanel() {
  const agents = usePipelineStore(s => s.agents);
  const rateLimitReset = usePipelineStore(s => s.rateLimitReset);
  const retryAgent = usePipelineStore(s => s.retryAgent);

  return (
    <div>
      {rateLimitReset != null && rateLimitReset > Date.now() && (
        <RateLimitBanner resetTime={rateLimitReset} />
      )}
      {agents.map((agent, index) => (
        <div key={agent.id}>
          <AgentCard agent={agent} index={index} onRetry={retryAgent} />
          {index < agents.length - 1 && (
            <ParticleStream
              fromColor={ACCENT_HEX[agents[index].id]}
              toColor={ACCENT_HEX[agents[index + 1].id]}
              active={agents[index].status === 'complete'}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function RateLimitBanner({ resetTime }: { resetTime: number }) {
  const [remaining, setRemaining] = useState(() =>
    Math.ceil((resetTime - Date.now()) / 1000)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      const diff = Math.ceil((resetTime - Date.now()) / 1000);
      if (diff <= 0) {
        clearInterval(interval);
        setRemaining(0);
      } else {
        setRemaining(diff);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [resetTime]);

  if (remaining <= 0) return null;

  return (
    <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 mb-4">
      <p className="text-amber-400 text-sm font-mono">
        Rate limited. Please wait {remaining}s before retrying.
      </p>
    </div>
  );
}
