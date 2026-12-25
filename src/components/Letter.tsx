import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EnvelopeIcon, HeadphonesIcon, HeartIcon, SparkleIcon } from './CuteIcons';
import { stripEmoji } from '../lib/stripEmoji';
import type { LetterLine } from '../types';

interface LetterProps {
  lines: LetterLine[];
  voiceUrl: string | null;
  playLabel: string;
  pauseLabel: string;
  replayLabel: string;
  onVoicePlayingChange: (playing: boolean) => void;
  onEnded?: () => void;
}

/**
 * Cinematic floating subtitle letter:
 * - Completely hidden until she taps Play.
 * - No line counter, no pause/replay clutter.
 * - Each line floats openly with staggered blur-to-sharp word animations,
 *   driven strictly by audio.currentTime.
 */
export function Letter({
  lines,
  voiceUrl,
  playLabel,
  onVoicePlayingChange,
  onEnded,
}: LetterProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const [duration, setDuration] = useState(0);

  const hasExplicitTimings = useMemo(
    () => lines.some((l) => typeof l.start === 'number' && typeof l.end === 'number'),
    [lines]
  );

  const effectiveLines = useMemo(() => {
    if (hasExplicitTimings) {
      return lines.map((line, i) => ({
        ...line,
        s: line.start ?? i * 3,
        e: line.end ?? (line.start ?? i * 3) + 3,
      }));
    }
    const total = duration > 0 ? duration : Math.max(lines.length * 4, 24);
    const totalChars = lines.reduce((sum, l) => sum + Math.max(l.text.length, 12), 0);
    let cursor = 0;
    return lines.map((line) => {
      const weight = Math.max(line.text.length, 12) / totalChars;
      const span = total * weight;
      const s = cursor;
      const e = cursor + span;
      cursor = e;
      return { ...line, s, e };
    });
  }, [lines, hasExplicitTimings, duration]);

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    const loop = () => {
      if (audioRef.current) {
        setCurrentTime(audioRef.current.currentTime);
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  const activeLineIndex = useMemo(() => {
    if (!hasStarted) return -1;
    if (hasEnded) return effectiveLines.length - 1;
    for (let i = 0; i < effectiveLines.length; i++) {
      if (currentTime >= effectiveLines[i].s && currentTime < effectiveLines[i].e) {
        return i;
      }
      if (currentTime < effectiveLines[i].s) {
        return Math.max(0, i - 1);
      }
    }
    return effectiveLines.length - 1;
  }, [currentTime, effectiveLines, hasStarted, hasEnded]);

  const handleStart = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    setHasStarted(true);
    setHasEnded(false);
    audio.currentTime = 0;
    try {
      await audio.play();
    } catch {
      // Ignore interruption
    }
  };

  const activeLine = activeLineIndex >= 0 ? effectiveLines[activeLineIndex] : null;
  const activeWords = activeLine ? stripEmoji(activeLine.text).split(' ') : [];

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 280,
        gap: 28,
      }}
    >
      {voiceUrl ? (
        <audio
          ref={audioRef}
          src={voiceUrl}
          preload="auto"
          playsInline
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
          onPlay={() => {
            setIsPlaying(true);
            setHasStarted(true);
            setHasEnded(false);
            onVoicePlayingChange(true);
          }}
          onPause={() => {
            setIsPlaying(false);
            onVoicePlayingChange(false);
          }}
          onEnded={() => {
            setIsPlaying(false);
            setHasEnded(true);
            onVoicePlayingChange(false);
            onEnded?.();
          }}
        />
      ) : null}

      <AnimatePresence mode="wait">
        {!hasStarted ? (
          <motion.div
            key="sealed"
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -18, scale: 0.92 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 18,
              textAlign: 'center',
            }}
          >
            <motion.div
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                padding: 20,
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(255,253,249,0.9) 0%, rgba(244,199,195,0.28) 100%)',
                boxShadow: '0 16px 38px rgba(201, 120, 93, 0.16)',
              }}
            >
              <EnvelopeIcon size={64} />
            </motion.div>

            <p
              style={{
                margin: 0,
                fontFamily: 'var(--font-body)',
                fontStyle: 'italic',
                fontSize: '0.98rem',
                lineHeight: 1.6,
                color: 'var(--cocoa-soft)',
                maxWidth: 260,
              }}
            >
              Dil se likha hai — bas aaram se baith ke sunna.
            </p>

            {voiceUrl ? (
              <motion.button
                type="button"
                className="btn-primary"
                style={{ minWidth: 215, marginTop: 4 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => void handleStart()}
              >
                <HeadphonesIcon size={18} color="#FFFAF5" />
                <span>{stripEmoji(playLabel)}</span>
              </motion.button>
            ) : (
              <span className="body-text" style={{ fontSize: '0.88rem', fontStyle: 'italic' }}>
                Ek pal, taiyaar ho raha hai...
              </span>
            )}
          </motion.div>
        ) : activeLine ? (
          <motion.div
            key={activeLineIndex}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18, filter: 'blur(4px)' }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              gap: 20,
              padding: '8px 6px',
            }}
          >
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4 }}
            >
              {activeLineIndex === effectiveLines.length - 1 ? (
                <SparkleIcon size={24} />
              ) : (
                <HeartIcon size={20} color="#E08E7D" />
              )}
            </motion.div>

            <p
              style={{
                margin: 0,
                fontFamily: 'var(--font-body)',
                fontSize: 'clamp(1.3rem, 5.8vw, 1.62rem)',
                fontWeight: 700,
                lineHeight: 1.52,
                color: 'var(--cocoa)',
                textWrap: 'balance',
                textShadow: '0 2px 18px rgba(255, 246, 236, 0.9)',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '0 0.28em',
              }}
            >
              {activeWords.map((word, wIdx) => (
                <motion.span
                  key={`${activeLineIndex}-${wIdx}`}
                  initial={{ opacity: 0, y: 12, filter: 'blur(5px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{
                    duration: 0.38,
                    delay: Math.min(wIdx * 0.055, 0.85),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {word}
                </motion.span>
              ))}
            </p>

            {isPlaying ? (
              <div className="voice-eq" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
