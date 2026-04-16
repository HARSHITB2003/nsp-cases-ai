import { useState, useEffect, useRef } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface TypingTextProps {
  text: string;
  speed?: number;
}

export function TypingText({ text, speed = 12 }: TypingTextProps) {
  const reduced = useReducedMotion();
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);
  const indexRef = useRef(0);

  useEffect(() => {
    if (reduced) {
      setDisplayed(text);
      setDone(true);
      return;
    }

    // Reset on text change
    indexRef.current = 0;
    setDisplayed('');
    setDone(false);

    const interval = setInterval(() => {
      indexRef.current += 1;
      if (indexRef.current >= text.length) {
        setDisplayed(text);
        setDone(true);
        clearInterval(interval);
      } else {
        setDisplayed(text.slice(0, indexRef.current));
      }
    }, 1000 / speed);

    return () => clearInterval(interval);
  }, [text, speed, reduced]);

  return (
    <span>
      {displayed}
      {!done && (
        <span className="animate-pulse text-white/50">|</span>
      )}
    </span>
  );
}
