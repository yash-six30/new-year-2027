import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import { CuteFaceIcon, DoubleHeartIcon, SparkleIcon } from '../components/CuteIcons';
import { stripEmoji } from '../lib/stripEmoji';

interface CelebrationProps {
  endLine: string;
  nextVisitLabel: string;
  nextVisitDate: string | null;
  onReplayLetter: () => void;
}

interface FireworkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
}

interface FireworkRocket {
  x: number;
  y: number;
  vy: number;
  targetY: number;
  color: string;
}

const FIREWORK_COLORS = ['#C9785D', '#F4A8A2', '#FFE4C7', '#E78A72', '#FFD6BA', '#FFFFFF'];

function getTimeLeft(isoDate: string) {
  const diff = Math.max(0, Date.parse(isoDate) - Date.now());
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds, done: diff === 0 };
}

export function Celebration({
  endLine,
  nextVisitLabel,
  nextVisitDate,
  onReplayLetter,
}: CelebrationProps) {
  const confettiCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fwCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [visitLeft, setVisitLeft] = useState(() =>
    nextVisitDate && !Number.isNaN(Date.parse(nextVisitDate)) ? getTimeLeft(nextVisitDate) : null
  );

  // Soft confetti bursts inside the mobile shell
  useEffect(() => {
    const canvas = confettiCanvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const launch = confetti.create(canvas, { resize: true });
    const burst = () => {
      void launch({
        particleCount: 45,
        spread: 85,
        startVelocity: 28,
        gravity: 0.7,
        origin: { x: 0.25 + Math.random() * 0.5, y: 0.35 + Math.random() * 0.25 },
        colors: ['#F4C7C3', '#C9785D', '#FFE4C7', '#E79F8A', '#FFF6EC'],
      });
    };

    burst();
    const id = window.setInterval(burst, 2600);
    return () => window.clearInterval(id);
  }, []);

  // Warm cozy fireworks animation inside the mobile shell
  useEffect(() => {
    const canvas = fwCanvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
    };
    resize();

    const rockets: FireworkRocket[] = [];
    const particles: FireworkParticle[] = [];

    const spawnRocket = () => {
      const w = canvas.getBoundingClientRect().width;
      const h = canvas.getBoundingClientRect().height;
      rockets.push({
        x: w * (0.18 + Math.random() * 0.64),
        y: h + 10,
        vy: -(5.2 + Math.random() * 2.2),
        targetY: h * (0.16 + Math.random() * 0.34),
        color: FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)],
      });
    };

    const explode = (x: number, y: number, color: string) => {
      const count = 34;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = 1.4 + Math.random() * 2.8;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.012 + Math.random() * 0.01,
          color,
          size: 2.2 + Math.random() * 1.8,
        });
      }
    };

    spawnRocket();
    const rocketTimer = window.setInterval(spawnRocket, 1150);

    let rafId = 0;
    const render = () => {
      const w = canvas.getBoundingClientRect().width;
      const h = canvas.getBoundingClientRect().height;
      ctx.clearRect(0, 0, w, h);

      // Update rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = r.color;
        ctx.fill();
        if (r.y <= r.targetY) {
          explode(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      // Update particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04; // gentle gravity
        p.alpha -= p.decay;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearInterval(rocketTimer);
      window.removeEventListener('resize', resize);
    };
  }, []);

  useEffect(() => {
    if (!nextVisitDate || Number.isNaN(Date.parse(nextVisitDate))) return;
    const id = window.setInterval(() => setVisitLeft(getTimeLeft(nextVisitDate)), 1000);
    return () => window.clearInterval(id);
  }, [nextVisitDate]);

  return (
    <div
      className="scene-layer"
      style={{
        background:
          'radial-gradient(circle at 50% 24%, #4f312c 0%, #341f1c 58%, #221412 100%)',
      }}
    >
      <canvas
        ref={fwCanvasRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />
      <canvas
        ref={confettiCanvasRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 2,
        }}
      />

      <div
        className="scene-inner scene-centered"
        style={{ position: 'relative', zIndex: 5, gap: 18 }}
      >
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 190, damping: 16 }}
          style={{ display: 'flex', alignItems: 'center', gap: 10 }}
        >
          <SparkleIcon size={28} color="#FFE4C7" accent="#F4A8A2" />
          <CuteFaceIcon mood="celebrate" size={68} />
          <SparkleIcon size={28} color="#FFE4C7" accent="#F4A8A2" />
        </motion.div>

        <motion.h1
          className="heading-xl"
          style={{
            color: '#FFF6EC',
            textShadow: '0 6px 26px rgba(244, 168, 162, 0.45)',
            fontSize: 'clamp(2.65rem, 11.5vw, 3.55rem)',
          }}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
        >
          {stripEmoji(endLine)}
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
        >
          <DoubleHeartIcon size={58} />
        </motion.div>

        <motion.p
          style={{
            margin: 0,
            color: 'rgba(255, 246, 236, 0.86)',
            fontSize: '1rem',
            lineHeight: 1.55,
            maxWidth: 280,
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.55 }}
        >
          2027 mein aur bhi zyada yaadein, dates, aur hansi — saath mein.
        </motion.p>

        {visitLeft && !visitLeft.done ? (
          <div style={{ width: '100%', marginTop: 10 }}>
            <p style={{ margin: '0 0 8px', fontSize: '0.86rem', color: 'rgba(255,246,236,0.78)' }}>
              {stripEmoji(nextVisitLabel)}
            </p>
            <div className="countdown-grid" style={{ marginTop: 0 }}>
              <div className="countdown-box">
                <span className="countdown-value">{String(visitLeft.days).padStart(2, '0')}</span>
                <span className="countdown-label">Days</span>
              </div>
              <div className="countdown-box">
                <span className="countdown-value">{String(visitLeft.hours).padStart(2, '0')}</span>
                <span className="countdown-label">Hrs</span>
              </div>
              <div className="countdown-box">
                <span className="countdown-value">{String(visitLeft.minutes).padStart(2, '0')}</span>
                <span className="countdown-label">Min</span>
              </div>
              <div className="countdown-box">
                <span className="countdown-value">{String(visitLeft.seconds).padStart(2, '0')}</span>
                <span className="countdown-label">Sec</span>
              </div>
            </div>
          </div>
        ) : null}

        <button
          type="button"
          className="btn-soft"
          style={{ marginTop: 16 }}
          onClick={onReplayLetter}
        >
          Chitthi phir se suno
        </button>
      </div>
    </div>
  );
}
