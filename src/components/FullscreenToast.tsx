import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SparkleIcon } from './CuteIcons';

export function FullscreenToast() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const canFs =
      typeof document !== 'undefined' &&
      Boolean(document.documentElement.requestFullscreen) &&
      !document.fullscreenElement &&
      window.innerWidth <= 768;

    if (!canFs) return;

    const showTimer = window.setTimeout(() => setVisible(true), 450);
    const hideTimer = window.setTimeout(() => setVisible(false), 9000);

    const onChange = () => {
      if (document.fullscreenElement) {
        setVisible(false);
      }
    };
    document.addEventListener('fullscreenchange', onChange);

    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
      document.removeEventListener('fullscreenchange', onChange);
    };
  }, []);

  const enterFullscreen = async () => {
    try {
      await document.documentElement.requestFullscreen();
    } catch {
      // Ignore if browser rejects fullscreen
    } finally {
      setVisible(false);
    }
  };

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: 22, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.96 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: 'absolute',
            left: 14,
            right: 14,
            bottom: 'calc(14px + var(--safe-bottom))',
            zIndex: 45,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '10px 10px 10px 14px',
            borderRadius: 999,
            background: 'rgba(255, 252, 248, 0.92)',
            border: '1px solid rgba(244, 199, 195, 0.85)',
            color: 'var(--cocoa)',
            boxShadow: '0 12px 30px rgba(74, 52, 46, 0.12)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
          }}
        >
          <SparkleIcon size={18} />

          <span style={{ fontSize: '0.82rem', lineHeight: 1.3, flex: 1 }}>
            Full screen mein aur bhi pyaara lagega
          </span>

          <button
            type="button"
            onClick={() => void enterFullscreen()}
            style={{
              appearance: 'none',
              border: 'none',
              borderRadius: 999,
              padding: '7px 14px',
              background: 'linear-gradient(135deg, var(--terracotta) 0%, #d4896f 100%)',
              color: '#FFFAF5',
              fontFamily: 'var(--font-body)',
              fontSize: '0.78rem',
              fontWeight: 500,
              whiteSpace: 'nowrap',
              cursor: 'pointer',
              boxShadow: '0 6px 14px rgba(201, 120, 93, 0.25)',
            }}
          >
            Full screen
          </button>

          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => setVisible(false)}
            style={{
              appearance: 'none',
              border: 'none',
              background: 'transparent',
              color: 'var(--cocoa-muted)',
              width: 26,
              height: 26,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              padding: 0,
              fontSize: '1.05rem',
            }}
          >
            ×
          </button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
