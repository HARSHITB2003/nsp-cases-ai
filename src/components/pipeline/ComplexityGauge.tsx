import { motion } from 'motion/react';

interface ComplexityGaugeProps {
  score: number;
  maxScore?: number;
}

const SEGMENT_COLORS = [
  '#00ff88', '#00ff88', '#22dd77',
  '#66cc44', '#aacc22', '#ccaa00',
  '#ff9f1c', '#ff7711', '#ff4422',
  '#ef4444',
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.05 },
  },
};

const segmentVariants = {
  hidden: { opacity: 0, scaleX: 0 },
  visible: { opacity: 1, scaleX: 1 },
};

export function ComplexityGauge({ score, maxScore = 10 }: ComplexityGaugeProps) {
  const clamped = Math.max(0, Math.min(maxScore, Math.round(score)));

  return (
    <div>
      <motion.div
        className="flex gap-[2px]"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {Array.from({ length: maxScore }, (_, i) => (
          <motion.div
            key={i}
            variants={segmentVariants}
            transition={{ duration: 0.2 }}
            className="h-2 flex-1 rounded-sm"
            style={{
              backgroundColor: i < clamped ? SEGMENT_COLORS[i] : 'rgba(255,255,255,0.1)',
              transformOrigin: 'left',
            }}
          />
        ))}
      </motion.div>
      <span className="font-mono text-sm text-text-secondary mt-1 block">
        {clamped}/{maxScore}
      </span>
    </div>
  );
}
