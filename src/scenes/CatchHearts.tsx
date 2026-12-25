import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { DoubleHeartIcon, HeartIcon } from '../components/CuteIcons';
import { stripEmoji } from '../lib/stripEmoji';

interface CatchHeartsProps {
  intro: string;
  winText: string;
  nextLabel: string;
  onNext: () => void;
}

interface FallingHeart {
  id: number;
  xPercent: number;
  durationSec: number;
  size: number;
}

const TARGET_SCORE = 10;

export function CatchHearts({ intro, winText, nextLabel, onNext }: CatchHeartsProps) {
  const [score, setScore] = useState(0);
  const [hearts, setHearts] = useState<FallingHeart[]>([]);
  const nextId = useRef(1);
  const won = score >= TARGET_SCORE;

  useEffect(() => {
    if (won) {
      setHearts([]);
      return;
    }

    const spawn = () => {
      const id = nextId.current++;
      const xPercent = 10 + Math.random() * 76;
      const durationSec = 3.2 + Math.random() * 1.4;
      const size = 44 + Math.round(Math.random() * 8);

      setHearts((prev) => [...prev.slice(-7), { id, xPercent, durationSec, size }]);
    };

    spawn();
    const interval = window.setInterval(spawn, 680);
    return () => window.clearInterval(interval);
  }, [won]);

  const catchHeart = (id: number) => {
    setHearts((prev) => prev.filter((h) => h.id !== id));
    setScore((s) => Math.min(TARGET_SCORE, s + 1));
  };

  return (
    <div className="scene-layer">
      <div className="scene-inner scene-centered" style={{ paddingTop: 'calc(64px + var(--safe-top))' }}>
        <motion.h2
          className="heading-lg"
          style={{ marginBottom: 8 }}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {won ? winText : intro}
        </motion.h2>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '6px 16px',
            borderRadius: 999,
            background: 'rgba(255, 250, 244, 0.9)',
            border: '1px solid rgba(244, 199, 195, 0.7)',
            fontWeight: 600,
            fontSize: '0.92rem',
            color: 'var(--terracotta)',
          }}
        >
          <HeartIcon size={16} />
          <span>
            {score} / {TARGET_SCORE}
          </span>
        </div>

        <div className="hearts-arena">
          {won ? (
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 220, damping: 16 }}
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 20,
                gap: 14,
              }}
            >
              <DoubleHeartIcon size={64} />
              <p className="body-text" style={{ maxWidth: 260 }}>
                {stripEmoji(winText)}
              </p>
            </motion.div>
          ) : (
            hearts.map((heart) => (
              <motion.button
                key={heart.id}
                type="button"
                aria-label="Catch heart"
                onPointerDown={(e) => {
                  e.preventDefault();
                  catchHeart(heart.id);
                }}
                onClick={() => catchHeart(heart.id)}
                initial={{ y: -56, opacity: 0, scale: 0.85 }}
                animate={{ y: 470, opacity: [0, 1, 1, 0.85], scale: 1 }}
                transition={{ duration: heart.durationSec, ease: 'linear' }}
                onAnimationComplete={() => {
                  setHearts((prev) => prev.filter((h) => h.id !== heart.id));
                }}
                style={{
                  position: 'absolute',
                  left: `${heart.xPercent}%`,
                  top: 0,
                  transform: 'translateX(-50%)',
                  width: 56,
                  height: 56,
                  border: 'none',
                  background: 'transparent',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  touchAction: 'manipulation',
                }}
              >
                <svg width={heart.size} height={heart.size} viewBox="0 0 24 24" fill="#C9785D">
                  <path d="M12 20.5s-7.4-4.5-9.7-8.9C.7 8.4 2.7 4.7 6.3 4.7c2.1 0 3.8 1.2 4.8 2.8L12 9l.9-1.5c1-1.6 2.7-2.8 4.8-2.8 3.6 0 5.6 3.7 4 6.9-2.3 4.4-9.7 8.9-9.7 8.9z" />
                </svg>
              </motion.button>
            ))
          )}
        </div>

        {won ? (
          <motion.button
            type="button"
            className="btn-primary"
            style={{ minWidth: 210 }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={onNext}
          >
            {nextLabel}
          </motion.button>
        ) : null}
      </div>
    </div>
  );
}
