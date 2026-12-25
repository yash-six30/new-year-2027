import { useState } from 'react';
import { motion } from 'framer-motion';
import { HeartIcon, SparkleIcon } from '../components/CuteIcons';
import type { LoveCardItem } from '../types';

interface LoveProps {
  cards: LoveCardItem[];
  cardPhotos: Array<string | null>;
  nextLabel: string;
  onNext: () => void;
}

export function Love({ cards, cardPhotos, nextLabel, onNext }: LoveProps) {
  const [flipped, setFlipped] = useState<Set<number>>(new Set());

  const toggleCard = (idx: number) => {
    setFlipped((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) {
        next.delete(idx);
      } else {
        next.add(idx);
      }
      return next;
    });
  };

  return (
    <div className="scene-layer">
      <div className="scene-inner" style={{ paddingTop: 'calc(64px + var(--safe-top))' }}>
        <motion.div
          style={{ textAlign: 'center' }}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="heading-lg">Jo mujhe tumme pasand hai</h2>
          <p className="body-text" style={{ fontSize: '0.9rem', marginTop: 4 }}>
            Har card pe tap karke palto
          </p>
        </motion.div>

        <div className="love-grid">
          {cards.map((card, idx) => {
            const isFlipped = flipped.has(idx);
            const photoUrl = cardPhotos[idx] ?? null;

            return (
              <motion.button
                key={idx}
                type="button"
                className={`flip-card${isFlipped ? ' flipped' : ''}`}
                onClick={() => toggleCard(idx)}
                aria-label={card.front}
                aria-pressed={isFlipped}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.07, duration: 0.45 }}
              >
                <div className="flip-card-inner">
                  <div className="flip-face flip-front">
                    <div style={{ marginBottom: 8 }}>
                      <SparkleIcon size={24} />
                    </div>
                    <span className="heading-md" style={{ fontSize: '1.48rem' }}>
                      {card.front}
                    </span>
                  </div>

                  <div
                    className="flip-face flip-back"
                    style={
                      photoUrl
                        ? {
                            padding: 0,
                            overflow: 'hidden',
                            background: '#4A342E',
                            justifyContent: 'flex-end',
                          }
                        : undefined
                    }
                  >
                    {photoUrl ? (
                      <>
                        <img
                          src={photoUrl}
                          alt={card.front}
                          decoding="async"
                          style={{
                            position: 'absolute',
                            inset: 0,
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            objectPosition: 'center',
                          }}
                        />
                        <div
                          style={{
                            position: 'relative',
                            zIndex: 2,
                            width: '100%',
                            padding: '28px 10px 12px',
                            background:
                              'linear-gradient(to top, rgba(46, 28, 24, 0.88) 0%, rgba(46, 28, 24, 0.45) 65%, transparent 100%)',
                          }}
                        >
                          <p
                            style={{
                              margin: 0,
                              fontSize: '0.8rem',
                              lineHeight: 1.38,
                              color: '#fffaf5',
                              fontWeight: 500,
                            }}
                          >
                            {card.back}
                          </p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div style={{ marginBottom: 8 }}>
                          <HeartIcon size={22} color="#FFE4C7" />
                        </div>
                        <p
                          style={{
                            margin: 0,
                            fontSize: '0.9rem',
                            lineHeight: 1.48,
                            color: '#fff9f2',
                          }}
                        >
                          {card.back}
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 'auto' }}>
          <button type="button" className="btn-primary" style={{ minWidth: 210 }} onClick={onNext}>
            {nextLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
