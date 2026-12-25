import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { AnimatePresence, motion } from 'framer-motion';
import { SparkleIcon } from '../components/CuteIcons';

interface UnlockCountdownProps {
  onComplete: () => void;
}

export function UnlockCountdown({ onComplete }: UnlockCountdownProps) {
  const [count, setCount] = useState(3);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const launcherRef = useRef<ReturnType<typeof confetti.create> | null>(null);

  useEffect(() => {
    if (canvasRef.current) {
      launcherRef.current = confetti.create(canvasRef.current, { resize: true });
    }
    return () => {
      launcherRef.current = null;
    };
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced && launcherRef.current) {
      void launcherRef.current({
        particleCount: count === 1 ? 65 : 32,
        spread: count === 1 ? 90 : 62,
        startVelocity: count === 1 ? 34 : 26,
        gravity: 0.78,
        origin: { x: 0.5, y: 0.55 },
        colors: ['#F4C7C3', '#C9785D', '#FFE4C7', '#E79F8A', '#FFF6EC'],
      });
    }

    const timer = window.setTimeout(() => {
      if (count > 1) {
        setCount((c) => c - 1);
      } else {
        onComplete();
      }
    }, 950);

    return () => window.clearTimeout(timer);
  }, [count, onComplete]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        textAlign: 'center',
      }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 25,
        }}
      />

      <div
        style={{
          position: 'relative',
          zIndex: 10,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 18,
        }}
      >
        <SparkleIcon size={32} />

        <div
          style={{
            minHeight: 110,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <AnimatePresence mode="wait">
            <motion.span
              key={count}
              initial={{ scale: 0.45, opacity: 0, y: 14 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 1.4, opacity: 0, y: -10 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: 'clamp(5.2rem, 24vw, 6.8rem)',
                fontWeight: 700,
                lineHeight: 1,
                color: 'var(--terracotta)',
                textShadow: '0 10px 28px rgba(201, 120, 93, 0.22)',
                display: 'block',
                textAlign: 'center',
              }}
            >
              {count}
            </motion.span>
          </AnimatePresence>
        </div>

        <p className="body-text" style={{ fontSize: '0.96rem', opacity: 0.85, margin: 0 }}>
          Taiyaar ho jao...
        </p>
      </div>
    </div>
  );
}
