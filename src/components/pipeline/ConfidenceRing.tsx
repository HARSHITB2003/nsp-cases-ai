import { motion } from 'motion/react';

interface ConfidenceRingProps {
  score: number;
  size?: number;
}

export function ConfidenceRing({ score, size = 80 }: ConfidenceRingProps) {
  const color = score < 40 ? '#ef4444' : score < 70 ? '#ff9f1c' : '#00ff88';
  const normalized = Math.max(0, Math.min(100, score)) / 100;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      style={{ rotate: '-90deg', transformOrigin: 'center' }}
    >
      {/* Background circle */}
      <circle
        cx={50}
        cy={50}
        r={40}
        fill="none"
        stroke="white"
        strokeOpacity={0.1}
        strokeWidth={4}
      />
      {/* Animated foreground */}
      <motion.circle
        cx={50}
        cy={50}
        r={40}
        fill="none"
        stroke={color}
        strokeWidth={4}
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: normalized }}
        transition={{ duration: 1, ease: 'easeOut' }}
      />
      {/* Center score text */}
      <text
        x={50}
        y={50}
        textAnchor="middle"
        dominantBaseline="central"
        fill="white"
        fontFamily="monospace"
        fontSize={18}
        style={{ rotate: '90deg', transformOrigin: 'center' }}
      >
        {score}
      </text>
    </svg>
  );
}
