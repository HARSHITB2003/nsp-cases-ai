import { motion } from 'motion/react';

interface AnimatedCheckmarkProps {
  color: string;
  size?: number;
}

export function AnimatedCheckmark({ color, size = 24 }: AnimatedCheckmarkProps) {
  return (
    <motion.svg
      viewBox="0 0 50 50"
      width={size}
      height={size}
      style={{ display: 'inline-block', verticalAlign: 'middle' }}
    >
      <motion.path
        d="M14 27 L 22 35 L 38 16"
        fill="none"
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      />
    </motion.svg>
  );
}
