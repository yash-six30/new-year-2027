import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CuteFaceIcon } from '../components/CuteIcons';
import { stripEmoji } from '../lib/stripEmoji';

interface LoveQuestionProps {
  ask: string;
  yesLabel: string;
  noLabel: string;
  noTaps: string[];
  winText: string;
  nextLabel: string;
  onNext: () => void;
}

export function LoveQuestion({
  ask,
  yesLabel,
  noLabel,
  noTaps,
  winText,
  nextLabel,
  onNext,
}: LoveQuestionProps) {
  const arenaRef = useRef<HTMLDivElement>(null);
  const [noCount, setNoCount] = useState(0);
  const [noOffset, setNoOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [answeredYes, setAnsweredYes] = useState(false);

  const dodgeNo = () => {
    const arena = arenaRef.current;
    const maxX = arena ? Math.max(48, Math.floor(arena.clientWidth * 0.28)) : 72;
    const maxY = 58;

    // Pick a clearly different offset strictly inside the mobile shell
    const nextX = (Math.random() > 0.5 ? 1 : -1) * (28 + Math.random() * (maxX - 28));
    const nextY = (Math.random() > 0.5 ? 1 : -1) * (18 + Math.random() * (maxY - 18));

    setNoOffset({ x: Math.round(nextX), y: Math.round(nextY) });
    setNoCount((c) => c + 1);
  };

  const hintMessage =
    noCount > 0 ? noTaps[(noCount - 1) % Math.max(noTaps.length, 1)] : null;

  return (
    <div className="scene-layer">
      <div className="scene-inner scene-centered">
        <motion.div
          ref={arenaRef}
          className="cozy-card"
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          style={{ padding: '32px 20px', overflow: 'hidden' }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
            <CuteFaceIcon mood={answeredYes ? 'blush' : 'pleading'} size={62} />
          </div>

          <h2 className="heading-lg" style={{ marginBottom: 12 }}>
            {answeredYes ? stripEmoji(winText) : stripEmoji(ask)}
          </h2>

          {answeredYes ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ marginTop: 18 }}
            >
              <button
                type="button"
                className="btn-primary"
                style={{ minWidth: 210 }}
                onClick={onNext}
              >
                {nextLabel}
              </button>
            </motion.div>
          ) : (
            <>
              <div style={{ minHeight: 26, marginBottom: 20 }}>
                {hintMessage ? (
                  <p className="body-text" style={{ color: 'var(--terracotta)', fontSize: '0.92rem' }}>
                    {stripEmoji(hintMessage)}
                  </p>
                ) : null}
              </div>

              <div
                style={{
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 14,
                  minHeight: 150,
                  justifyContent: 'center',
                }}
              >
                <motion.button
                  type="button"
                  className="btn-primary"
                  style={{ minWidth: 200, zIndex: 2 }}
                  animate={{ scale: Math.min(1.22, 1 + noCount * 0.05) }}
                  onClick={() => setAnsweredYes(true)}
                >
                  {yesLabel}
                </motion.button>

                <motion.button
                  type="button"
                  className="btn-soft"
                  style={{ minWidth: 112, zIndex: 1 }}
                  animate={{ x: noOffset.x, y: noOffset.y }}
                  transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    dodgeNo();
                  }}
                  onClick={dodgeNo}
                >
                  {noLabel}
                </motion.button>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}
