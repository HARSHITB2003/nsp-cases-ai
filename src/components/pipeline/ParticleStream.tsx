import { useRef, useEffect, useCallback } from 'react';
import { useIsMobile } from '../../hooks/useReducedMotion';

interface ParticleStreamProps {
  fromColor: string;
  toColor: string;
  active: boolean;
}

interface Particle {
  x: number;
  y: number;
  speed: number;
  opacity: number;
  size: number;
}

function hexToRgb(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return [r, g, b];
}

function lerpColor(
  from: [number, number, number],
  to: [number, number, number],
  t: number
): string {
  const r = Math.round(from[0] + (to[0] - from[0]) * t);
  const g = Math.round(from[1] + (to[1] - from[1]) * t);
  const b = Math.round(from[2] + (to[2] - from[2]) * t);
  return `rgb(${r},${g},${b})`;
}

const MAX_PARTICLES = 15;
const STREAM_HEIGHT = 48;

export function ParticleStream({ fromColor, toColor, active }: ParticleStreamProps) {
  const isMobile = useIsMobile();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const particlesRef = useRef<Particle[]>([]);
  const widthRef = useRef(200);

  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = widthRef.current;
    const h = STREAM_HEIGHT;
    const dpr = window.devicePixelRatio || 1;

    ctx.clearRect(0, 0, w * dpr, h * dpr);

    const fromRgb = hexToRgb(fromColor);
    const toRgb = hexToRgb(toColor);

    // Spawn new particles
    if (particlesRef.current.length < MAX_PARTICLES && Math.random() > 0.6) {
      particlesRef.current.push({
        x: w / 2 + (Math.random() - 0.5) * 10,
        y: 0,
        speed: 0.8 + Math.random() * 0.6,
        opacity: 0.6 + Math.random() * 0.4,
        size: 1.5 + Math.random() * 1.5,
      });
    }

    // Update and draw
    particlesRef.current = particlesRef.current.filter(p => {
      p.y += p.speed;
      p.x += (Math.random() - 0.5) * 0.5; // slight x-wobble

      if (p.y > h) return false;

      const t = p.y / h;
      const color = lerpColor(fromRgb, toRgb, t);
      const fadeOpacity = p.opacity * (t < 0.1 ? t / 0.1 : t > 0.9 ? (1 - t) / 0.1 : 1);

      ctx.beginPath();
      ctx.arc(p.x * dpr, p.y * dpr, p.size * dpr, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.globalAlpha = fadeOpacity;
      ctx.fill();
      ctx.globalAlpha = 1;

      return true;
    });

    rafRef.current = requestAnimationFrame(animate);
  }, [fromColor, toColor]);

  // Handle canvas sizing via ResizeObserver
  useEffect(() => {
    if (isMobile || !active) return;

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const observer = new ResizeObserver(entries => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        widthRef.current = w;
        const dpr = window.devicePixelRatio || 1;
        canvas.width = w * dpr;
        canvas.height = STREAM_HEIGHT * dpr;
        canvas.style.width = `${w}px`;
        canvas.style.height = `${STREAM_HEIGHT}px`;
      }
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, [isMobile, active]);

  // Start/stop animation loop
  useEffect(() => {
    if (isMobile || !active) {
      particlesRef.current = [];
      return;
    }

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(rafRef.current);
      particlesRef.current = [];
    };
  }, [active, isMobile, animate]);

  // Mobile or inactive: simple static line
  if (isMobile || !active) {
    return (
      <div className="flex justify-center py-1">
        <div
          className="w-px bg-white/[0.08]"
          style={{ height: active ? STREAM_HEIGHT : 24 }}
        />
      </div>
    );
  }

  return (
    <div ref={containerRef} className="flex justify-center py-1 w-full">
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: STREAM_HEIGHT }}
      />
    </div>
  );
}
