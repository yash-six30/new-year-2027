import { motion } from 'framer-motion';
import { PhotoCard } from '../components/PhotoCard';

interface TimelineProps {
  captions: string[];
  photos: Array<string | null>;
  nextLabel: string;
  loadingLabel: string;
  onNext: () => void;
}

export function Timeline({ captions, photos, nextLabel, loadingLabel, onNext }: TimelineProps) {
  return (
    <div className="scene-layer">
      <div className="scene-inner" style={{ paddingTop: 'calc(64px + var(--safe-top))' }}>
        <motion.div
          style={{ textAlign: 'center', marginBottom: 22 }}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="heading-lg">Humari yaadein</h2>
          <p className="body-text" style={{ fontSize: '0.9rem', marginTop: 4 }}>
            Neeche scroll karo, ek ek karke
          </p>
        </motion.div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 26, marginBottom: 32 }}>
          {captions.map((caption, idx) => (
            <PhotoCard
              key={idx}
              index={idx}
              src={photos[idx] ?? null}
              caption={caption}
              loadingLabel={loadingLabel}
            />
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', paddingBottom: 12 }}>
          <button type="button" className="btn-primary" style={{ minWidth: 210 }} onClick={onNext}>
            {nextLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
