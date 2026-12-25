import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckBadgeIcon,
  ForgiveCardIcon,
  GiftBoxIcon,
  HugIcon,
  ShoppingBagIcon,
} from '../components/CuteIcons';
import { stripEmoji } from '../lib/stripEmoji';

interface CouponsProps {
  intro: string;
  items: string[];
  nextLabel: string;
  onNext: () => void;
}

function getGiftIcon(idx: number) {
  if (idx === 0) return <HugIcon size={44} />;
  if (idx === 1) return <ShoppingBagIcon size={44} />;
  return <ForgiveCardIcon size={44} />;
}

export function Coupons({ intro, items, nextLabel, onNext }: CouponsProps) {
  const [revealedCount, setRevealedCount] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const launcherRef = useRef<ReturnType<typeof confetti.create> | null>(null);
  const allRevealed = revealedCount >= items.length;

  useEffect(() => {
    if (canvasRef.current) {
      launcherRef.current = confetti.create(canvasRef.current, { resize: true });
    }
    return () => {
      launcherRef.current = null;
    };
  }, []);

  const fireGiftPop = (idx: number, isFinal: boolean) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!launcherRef.current) return;
    const originY = 0.36 + idx * 0.14;
    void launcherRef.current({
      particleCount: isFinal ? 68 : 34,
      spread: isFinal ? 95 : 65,
      startVelocity: isFinal ? 32 : 24,
      gravity: 0.78,
      origin: { x: 0.5, y: originY },
      colors: ['#F4C7C3', '#C9785D', '#FFE4C7', '#E79F8A', '#FFF6EC'],
    });
  };

  const revealNext = (idx: number) => {
    const nextCount = Math.min(items.length, revealedCount + 1);
    setRevealedCount(nextCount);
    fireGiftPop(idx, nextCount === items.length);
  };

  return (
    <div className="scene-layer">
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

      <div className="scene-inner scene-centered" style={{ paddingTop: 'calc(64px + var(--safe-top))', position: 'relative', zIndex: 10 }}>
        <motion.div
          style={{ width: '100%' }}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="heading-lg" style={{ marginBottom: 6 }}>
            {allRevealed ? 'Teeno gifts tumhare!' : stripEmoji(intro)}
          </h2>
          <p className="body-text" style={{ fontSize: '0.9rem', marginBottom: 20 }}>
            {allRevealed ? 'Ek nahi, teeno ke teeno pakke' : 'Tap karke ek ek gift kholo'}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 24 }}>
            {items.map((text, idx) => {
              const isRevealed = idx < revealedCount;
              const isNext = idx === revealedCount;

              return (
                <div key={idx} style={{ width: '100%' }}>
                  <AnimatePresence mode="wait">
                    {isRevealed ? (
                      <motion.div
                        key="revealed"
                        className="coupon-card selected"
                        initial={{ opacity: 0, scale: 0.65, rotate: -4, y: 16 }}
                        animate={{
                          opacity: 1,
                          scale: 1,
                          rotate: 0,
                          y: 0,
                          boxShadow: [
                            '0 0 0 0px rgba(201, 120, 93, 0.45)',
                            '0 0 0 14px rgba(201, 120, 93, 0)',
                            '0 12px 28px rgba(201, 120, 93, 0.22)',
                          ],
                        }}
                        transition={{
                          type: 'spring',
                          stiffness: 280,
                          damping: 18,
                          boxShadow: { duration: 0.85, ease: 'easeOut' },
                        }}
                      >
                        <motion.div
                          initial={{ scale: 0.4, rotate: -18 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ type: 'spring', stiffness: 320, damping: 14, delay: 0.08 }}
                          style={{ flexShrink: 0 }}
                        >
                          {getGiftIcon(idx)}
                        </motion.div>
                        <motion.span
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.35, delay: 0.14 }}
                          style={{ fontSize: '0.94rem', lineHeight: 1.45, flex: 1 }}
                        >
                          {stripEmoji(text)}
                        </motion.span>
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: 'spring', stiffness: 400, damping: 16, delay: 0.22 }}
                          style={{ flexShrink: 0 }}
                        >
                          <CheckBadgeIcon size={22} />
                        </motion.div>
                      </motion.div>
                    ) : (
                      <motion.button
                        key="wrapped"
                        type="button"
                        className="coupon-card"
                        onClick={isNext ? () => revealNext(idx) : undefined}
                        disabled={!isNext}
                        whileTap={isNext ? { scale: 0.94, rotate: -2 } : undefined}
                        animate={
                          isNext
                            ? {
                                scale: [1, 1.025, 1],
                                rotate: [0, -1, 1, 0],
                                boxShadow: [
                                  '0 8px 22px rgba(74, 52, 46, 0.08)',
                                  '0 14px 30px rgba(201, 120, 93, 0.25)',
                                  '0 8px 22px rgba(74, 52, 46, 0.08)',
                                ],
                              }
                            : undefined
                        }
                        transition={
                          isNext
                            ? { duration: 1.6, repeat: Infinity, ease: 'easeInOut' }
                            : undefined
                        }
                        style={{
                          opacity: isNext ? 1 : 0.48,
                          cursor: isNext ? 'pointer' : 'default',
                          justifyContent: 'space-between',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <motion.div
                            animate={isNext ? { y: [0, -3, 0] } : undefined}
                            transition={isNext ? { duration: 1.2, repeat: Infinity } : undefined}
                          >
                            <GiftBoxIcon size={38} />
                          </motion.div>
                          <span className="heading-md" style={{ fontSize: '1.45rem' }}>
                            Gift #{idx + 1}
                          </span>
                        </div>
                        <span
                          style={{
                            fontSize: '0.82rem',
                            color: 'var(--terracotta)',
                            fontWeight: 600,
                          }}
                        >
                          {isNext ? 'Tap to open' : 'Locked'}
                        </span>
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {allRevealed ? (
            <motion.button
              type="button"
              className="btn-primary"
              style={{ minWidth: 220 }}
              initial={{ opacity: 0, y: 14, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.25, type: 'spring', stiffness: 240, damping: 18 }}
              onClick={onNext}
            >
              {stripEmoji(nextLabel)}
            </motion.button>
          ) : null}
        </motion.div>
      </div>
    </div>
  );
}
