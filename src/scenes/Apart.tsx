import { motion } from 'framer-motion';
import { HeartLoader } from '../components/HeartLoader';

interface ApartPairUrls {
  me: string | null;
  her: string | null;
}

interface ApartProps {
  captions: string[];
  pairs: ApartPairUrls[];
  nextLabel: string;
  loadingLabel: string;
  onNext: () => void;
}

export function Apart({ captions, pairs, nextLabel, loadingLabel, onNext }: ApartProps) {
  return (
    <div className="scene-layer">
      <div className="scene-inner" style={{ paddingTop: 'calc(64px + var(--safe-top))' }}>
        <motion.div
          style={{ textAlign: 'center', marginBottom: 20 }}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="heading-lg">Door rehke bhi saath</h2>
          <p className="body-text" style={{ fontSize: '0.9rem', marginTop: 4 }}>
            Alag pal, par dil ek hi jagah
          </p>
        </motion.div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, marginBottom: 28 }}>
          {captions.map((caption, idx) => {
            const pair = pairs[idx] ?? { me: null, her: null };
            return (
              <motion.div
                key={idx}
                className="apart-pair"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55 }}
              >
                <div className="apart-photos">
                  <div className="apart-img-wrap">
                    {pair.me ? (
                      <img src={pair.me} alt={`${caption} - me`} decoding="async" />
                    ) : (
                      <div
                        style={{
                          width: '100%',
                          height: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <HeartLoader label={loadingLabel} />
                      </div>
                    )}
                  </div>
                  <div className="apart-img-wrap">
                    {pair.her ? (
                      <img src={pair.her} alt={`${caption} - her`} decoding="async" />
                    ) : (
                      <div
                        style={{
                          width: '100%',
                          height: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <HeartLoader label={loadingLabel} />
                      </div>
                    )}
                  </div>
                </div>
                <p className="polaroid-caption" style={{ fontSize: '1.3rem', marginTop: 10 }}>
                  {caption}
                </p>
              </motion.div>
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
