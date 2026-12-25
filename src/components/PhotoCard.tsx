import { motion } from 'framer-motion';
import { HeartLoader } from './HeartLoader';

interface PhotoCardProps {
  src: string | null;
  caption: string;
  index: number;
  loadingLabel: string;
}

export function PhotoCard({ src, caption, index, loadingLabel }: PhotoCardProps) {
  const tilt = index % 2 === 0 ? -1.8 : 1.8;

  return (
    <motion.figure
      className="polaroid"
      style={{ margin: 0 }}
      initial={{ opacity: 0, y: 28, rotate: tilt * 1.8 }}
      whileInView={{ opacity: 1, y: 0, rotate: tilt }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="polaroid-frame">
        {src ? (
          <img src={src} alt={caption} decoding="async" loading="eager" />
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 16,
            }}
          >
            <HeartLoader label={loadingLabel} />
          </div>
        )}
      </div>
      <figcaption className="polaroid-caption">{caption}</figcaption>
    </motion.figure>
  );
}
