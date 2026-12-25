import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useAnimation } from 'framer-motion';
import { PUBLIC_UI } from '../data/publicUi';
import { stripEmoji } from '../lib/stripEmoji';
import { CuteFaceIcon, HeartIcon, SparkleIcon } from './CuteIcons';

interface PasswordGateProps {
  onSubmitPassword: (digits: string) => Promise<void>;
  errorText: string | null;
  isUnlocking: boolean;
  shakeKey: number;
}

type ActivePicker = 'day' | 'month' | 'year' | null;

const DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'));
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const YEARS = Array.from({ length: 21 }, (_, i) => String(1990 + i));

function getFunnyReaction(
  dayIdx: number | null,
  monthIdx: number | null,
  yearIdx: number | null
): string {
  if (yearIdx !== null) {
    const yr = 1990 + yearIdx;
    if (yr <= 1994) return 'Itni bhi senior nahi ho madam, sach batao';
    if (yr >= 2006) return 'Bacchi banne ki koshish? Pakdi gayi';
  }
  if (dayIdx !== null && monthIdx === null && yearIdx === null) {
    return 'Chalo din toh hua, ab mahina bhi batao';
  }
  if (dayIdx !== null && monthIdx !== null && yearIdx === null) {
    return 'Saal chhupana mat, umar sabko pata hai';
  }
  if (dayIdx !== null && monthIdx !== null && yearIdx !== null) {
    return 'Lock toh pakka khulne wala hai... shayad';
  }
  return 'Tap karke seedha apna birthday chuno';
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
  const [activePicker, setActivePicker] = useState<ActivePicker>(null);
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
  const funnyLine = getFunnyReaction(dayIdx, monthIdx, yearIdx);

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
              animate={{ rotate: [0, -4, 4, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}
            >
              <CuteFaceIcon mood={errorText ? 'pleading' : isComplete ? 'blush' : 'happy'} size={54} />
            </motion.div>

            <h1 className="heading-lg" style={{ marginBottom: 6 }}>
              {PUBLIC_UI.gateTitle}
            </h1>

            <p className="body-text" style={{ fontSize: '0.92rem' }}>
              {stripEmoji(PUBLIC_UI.gateHint)}
            </p>

            {/* 3 instant-tap date chips */}
            <div className="date-chips">
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                className={`date-chip${activePicker === 'day' ? ' active' : ''}${dayIdx !== null ? ' filled' : ''}`}
                onClick={() => setActivePicker((p) => (p === 'day' ? null : 'day'))}
              >
                <span className="date-tile-label">Day</span>
                <span className={`date-tile-value${dayIdx === null ? ' empty' : ''}`}>
                  {dayIdx !== null ? DAYS[dayIdx] : '--'}
                </span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                className={`date-chip${activePicker === 'month' ? ' active' : ''}${monthIdx !== null ? ' filled' : ''}`}
                onClick={() => setActivePicker((p) => (p === 'month' ? null : 'month'))}
              >
                <span className="date-tile-label">Month</span>
                <span className={`date-tile-value${monthIdx === null ? ' empty' : ''}`}>
                  {monthIdx !== null ? MONTHS[monthIdx] : '---'}
                </span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                className={`date-chip${activePicker === 'year' ? ' active' : ''}${yearIdx !== null ? ' filled' : ''}`}
                onClick={() => setActivePicker((p) => (p === 'year' ? null : 'year'))}
              >
                <span className="date-tile-label">Year</span>
                <span className={`date-tile-value${yearIdx === null ? ' empty' : ''}`}>
                  {yearIdx !== null ? YEARS[yearIdx] : '----'}
                </span>
              </motion.button>
            </div>

            {/* Instant 1-tap grid picker */}
            <AnimatePresence mode="wait">
              {activePicker === 'day' && (
                <motion.div
                  key="grid-day"
                  className="quick-grid quick-grid-days"
                  initial={{ opacity: 0, height: 0, y: -6 }}
                  animate={{ opacity: 1, height: 'auto', y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                >
                  {DAYS.map((d, idx) => (
                    <button
                      key={d}
                      type="button"
                      className={`quick-cell${dayIdx === idx ? ' selected' : ''}`}
                      onClick={() => {
                        setDayIdx(idx);
                        setActivePicker(monthIdx === null ? 'month' : yearIdx === null ? 'year' : null);
                      }}
                    >
                      {d}
                    </button>
                  ))}
                </motion.div>
              )}

              {activePicker === 'month' && (
                <motion.div
                  key="grid-month"
                  className="quick-grid quick-grid-months"
                  initial={{ opacity: 0, height: 0, y: -6 }}
                  animate={{ opacity: 1, height: 'auto', y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                >
                  {MONTHS.map((m, idx) => (
                    <button
                      key={m}
                      type="button"
                      className={`quick-cell${monthIdx === idx ? ' selected' : ''}`}
                      onClick={() => {
                        setMonthIdx(idx);
                        setActivePicker(yearIdx === null ? 'year' : dayIdx === null ? 'day' : null);
                      }}
                    >
                      {m}
                    </button>
                  ))}
                </motion.div>
              )}

              {activePicker === 'year' && (
                <motion.div
                  key="grid-year"
                  className="quick-grid quick-grid-years"
                  initial={{ opacity: 0, height: 0, y: -6 }}
                  animate={{ opacity: 1, height: 'auto', y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                >
                  {YEARS.map((y, idx) => (
                    <button
                      key={y}
                      type="button"
                      className={`quick-cell${yearIdx === idx ? ' selected' : ''}`}
                      onClick={() => {
                        setYearIdx(idx);
                        setActivePicker(dayIdx === null ? 'day' : monthIdx === null ? 'month' : null);
                      }}
                    >
                      {y}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Funny reaction / error message */}
            <div style={{ minHeight: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '8px 0 12px' }}>
              <AnimatePresence mode="wait">
                {errorText ? (
                  <motion.p
                    key={`err-${shakeKey}`}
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
                ) : (
                  <motion.div
                    key={funnyLine}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="date-preview-pill"
                    style={{ marginBottom: 0 }}
                  >
                    {isComplete ? <SparkleIcon size={13} /> : <HeartIcon size={12} color="#C9785D" />}
                    <span>{funnyLine}</span>
                  </motion.div>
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
