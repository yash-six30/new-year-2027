import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useAnimation } from 'framer-motion';
import { PUBLIC_UI } from '../data/publicUi';
import { stripEmoji } from '../lib/stripEmoji';
import { HeartIcon, SparkleIcon } from './CuteIcons';

interface PasswordGateProps {
  onSubmitPassword: (digits: string) => Promise<void>;
  errorText: string | null;
  isUnlocking: boolean;
  shakeKey: number;
}

const DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'));
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const YEARS = Array.from({ length: 21 }, (_, i) => String(1990 + i));

interface DateTileProps {
  label: string;
  items: string[];
  valueIdx: number | null;
  placeholder: string;
  onChange: (nextIdx: number) => void;
  defaultStartIdx: number;
}

function DateTile({
  label,
  items,
  valueIdx,
  placeholder,
  onChange,
  defaultStartIdx,
}: DateTileProps) {
  const [dir, setDir] = useState(1);

  const step = (delta: number) => {
    setDir(delta);
    if (valueIdx === null) {
      onChange(defaultStartIdx);
      return;
    }
    const next = (valueIdx + delta + items.length) % items.length;
    onChange(next);
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (Math.abs(e.deltaY) < 6) return;
    step(e.deltaY > 0 ? 1 : -1);
  };

  const display = valueIdx !== null ? items[valueIdx] : placeholder;

  return (
    <div className={`date-tile${valueIdx !== null ? ' filled' : ''}`} onWheel={handleWheel}>
      <span className="date-tile-label">{label}</span>

      <button
        type="button"
        className="date-tile-btn"
        aria-label={`Increase ${label}`}
        onClick={() => step(1)}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="18 15 12 9 6 15" />
        </svg>
      </button>

      <div
        className="date-tile-value-wrap"
        onClick={() => step(1)}
        role="button"
        tabIndex={0}
        aria-label={`Select ${label}`}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            step(1);
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            step(-1);
          }
        }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={display}
            className={`date-tile-value${valueIdx === null ? ' empty' : ''}`}
            initial={{ y: dir * 20, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: dir * -20, opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            {display}
          </motion.span>
        </AnimatePresence>
      </div>

      <button
        type="button"
        className="date-tile-btn"
        aria-label={`Decrease ${label}`}
        onClick={() => step(-1)}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
    </div>
  );
}

export function PasswordGate({
  onSubmitPassword,
  errorText,
  isUnlocking,
  shakeKey,
}: PasswordGateProps) {
  // No preselected date
  const [dayIdx, setDayIdx] = useState<number | null>(null);
  const [monthIdx, setMonthIdx] = useState<number | null>(null);
  const [yearIdx, setYearIdx] = useState<number | null>(null);
  const controls = useAnimation();

  useEffect(() => {
    if (shakeKey > 0) {
      void controls.start({
        x: [0, -10, 10, -7, 7, -3, 3, 0],
        transition: { duration: 0.45 },
      });
    }
  }, [shakeKey, controls]);

  const isComplete = dayIdx !== null && monthIdx !== null && yearIdx !== null;

  const handleOpen = async () => {
    if (!isComplete || isUnlocking) return;
    const dd = DAYS[dayIdx];
    const mm = String(monthIdx + 1).padStart(2, '0');
    const yyyy = YEARS[yearIdx];
    await onSubmitPassword(`${dd}${mm}${yyyy}`);
  };

  return (
    <div className="scene-layer">
      <div className="scene-inner scene-centered">
        <motion.div
          className="cozy-card"
          initial={{ opacity: 0, y: 18, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div animate={controls}>
            <motion.div
              animate={{ scale: [1, 1.06, 1] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}
              aria-hidden="true"
            >
              <svg width="46" height="46" viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="32" r="28" fill="#FAE1DE" />
                <rect x="18" y="30" width="28" height="19" rx="6" fill="#C9785D" />
                <path
                  d="M24 30v-5c0-4.4 3.6-8 8-8s8 3.6 8 8v5"
                  stroke="#4A342E"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <circle cx="32" cy="39" r="2.8" fill="#FFF6EC" />
              </svg>
            </motion.div>

            <h1 className="heading-lg" style={{ marginBottom: 6 }}>
              {PUBLIC_UI.gateTitle}
            </h1>

            <p className="body-text" style={{ fontSize: '0.92rem' }}>
              {stripEmoji(PUBLIC_UI.gateHint)}
            </p>

            <div className="date-tiles">
              <DateTile
                label="Day"
                items={DAYS}
                valueIdx={dayIdx}
                placeholder="--"
                onChange={setDayIdx}
                defaultStartIdx={0}
              />
              <DateTile
                label="Month"
                items={MONTHS}
                valueIdx={monthIdx}
                placeholder="---"
                onChange={setMonthIdx}
                defaultStartIdx={0}
              />
              <DateTile
                label="Year"
                items={YEARS}
                valueIdx={yearIdx}
                placeholder="----"
                onChange={setYearIdx}
                defaultStartIdx={10}
              />
            </div>

            <div style={{ minHeight: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
              <AnimatePresence mode="wait">
                {errorText ? (
                  <motion.p
                    key="err"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    style={{
                      margin: 0,
                      fontSize: '0.88rem',
                      color: '#B84A39',
                      fontWeight: 500,
                    }}
                  >
                    {stripEmoji(errorText)}
                  </motion.p>
                ) : isComplete ? (
                  <motion.div
                    key="preview"
                    className="date-preview-pill"
                    style={{ marginBottom: 0 }}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                  >
                    <SparkleIcon size={14} />
                    <span>
                      {DAYS[dayIdx]} {MONTHS[monthIdx]} {YEARS[yearIdx]}
                    </span>
                    <HeartIcon size={12} color="#C9785D" />
                  </motion.div>
                ) : (
                  <motion.p
                    key="hint"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    style={{ margin: 0, fontSize: '0.78rem', color: 'var(--cocoa-muted)' }}
                  >
                    Arrows tap karo ya scroll karo
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <motion.button
              type="button"
              className="btn-primary"
              style={{ width: '100%' }}
              disabled={!isComplete || isUnlocking}
              whileTap={isComplete && !isUnlocking ? { scale: 0.97 } : undefined}
              onClick={() => void handleOpen()}
            >
              {isUnlocking ? PUBLIC_UI.loading : PUBLIC_UI.gateButton}
            </motion.button>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
