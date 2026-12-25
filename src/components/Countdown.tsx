import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { PUBLIC_UI } from '../data/publicUi';
import { stripEmoji } from '../lib/stripEmoji';

interface CountdownProps {
  initialRemainingMs: number;
  onReachedZero: () => void;
}

function splitDuration(ms: number) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds };
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export function Countdown({ initialRemainingMs, onReachedZero }: CountdownProps) {
  const [remainingMs, setRemainingMs] = useState(initialRemainingMs);

  useEffect(() => {
    const startPerf = performance.now();
    let fired = false;

    const tick = () => {
      const elapsed = performance.now() - startPerf;
      const next = Math.max(0, initialRemainingMs - elapsed);
      setRemainingMs(next);
      if (next === 0 && !fired) {
        fired = true;
        onReachedZero();
      }
    };

    const id = window.setInterval(tick, 250);
    tick();
    return () => window.clearInterval(id);
  }, [initialRemainingMs, onReachedZero]);

  const { days, hours, minutes, seconds } = splitDuration(remainingMs);

  return (
    <div className="scene-layer">
      <div className="scene-inner scene-centered">
        <motion.div
          className="cozy-card"
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div
            animate={{ scale: [1, 1.07, 1] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ marginBottom: 12 }}
            aria-hidden="true"
          >
            <svg width="46" height="46" viewBox="0 0 64 64" fill="none">
              <circle cx="32" cy="32" r="28" fill="#FAE1DE" />
              <path
                d="M32 45s-11.8-7-15.4-14C14 25.8 17 20 22.8 20c3.4 0 6.1 1.9 7.6 4.4L32 27l1.6-2.6C35.1 21.9 37.8 20 41.2 20c5.8 0 8.8 5.8 6.2 11C43.8 38 32 45 32 45z"
                fill="#C9785D"
              />
            </svg>
          </motion.div>

          <h1 className="heading-lg" style={{ marginBottom: 10 }}>
            {stripEmoji(PUBLIC_UI.countdown)}
          </h1>

          <p className="body-text">{stripEmoji(PUBLIC_UI.countdownSub)}</p>

          <div className="countdown-grid" role="timer" aria-live="polite">
            <div className="countdown-box">
              <span className="countdown-value">{pad(days)}</span>
              <span className="countdown-label">Days</span>
            </div>
            <div className="countdown-box">
              <span className="countdown-value">{pad(hours)}</span>
              <span className="countdown-label">Hrs</span>
            </div>
            <div className="countdown-box">
              <span className="countdown-value">{pad(minutes)}</span>
              <span className="countdown-label">Min</span>
            </div>
            <div className="countdown-box">
              <span className="countdown-value">{pad(seconds)}</span>
              <span className="countdown-label">Sec</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
