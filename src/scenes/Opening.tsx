import { motion } from 'framer-motion';
import { HeartIcon } from '../components/CuteIcons';
import { HeartLoader } from '../components/HeartLoader';
import { stripEmoji } from '../lib/stripEmoji';

interface OpeningProps {
  title: string;
  line: string;
  beginLabel: string;
  loadingLabel: string;
  photoUrl: string | null;
  onBegin: () => void;
}

export function Opening({
  title,
  line,
  beginLabel,
  loadingLabel,
  photoUrl,
  onBegin,
}: OpeningProps) {
  return (
    <div className="scene-layer">
      <div className="scene-inner scene-centered">
        <motion.div
          style={{ width: '100%', maxWidth: 320, marginBottom: 22 }}
          initial={{ opacity: 0, y: 20, scale: 0.96, rotate: -1.5 }}
          animate={{ opacity: 1, y: 0, scale: 1, rotate: -1.2 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="polaroid">
            <div className="polaroid-frame">
              {photoUrl ? (
                <img src={photoUrl} alt={title} decoding="async" />
              ) : (
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(155deg, #fae5e0 0%, #fff2e6 100%)',
                  }}
                >
                  <HeartLoader label={loadingLabel} />
                </div>
              )}
            </div>
          </div>
        </motion.div>

        <motion.h1
          className="heading-xl"
          style={{ marginBottom: 10 }}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.25 }}
        >
          {title}
        </motion.h1>

        <motion.p
          className="body-text"
          style={{ marginBottom: 28, maxWidth: 320 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.75, delay: 0.45 }}
        >
          {line}
        </motion.p>

        <motion.button
          type="button"
          className="btn-primary"
          style={{ minWidth: 220 }}
          onClick={onBegin}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.65 }}
        >
          <HeartIcon size={17} color="#FFFAF5" />
          <span>{stripEmoji(beginLabel)}</span>
        </motion.button>
      </div>
    </div>
  );
}
