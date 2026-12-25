import { useState } from 'react';
import { motion } from 'framer-motion';
import { SparkleIcon } from '../components/CuteIcons';
import { Letter } from '../components/Letter';
import type { LetterLine } from '../types';

interface FinaleProps {
  title: string;
  letter: LetterLine[];
  voiceUrl: string | null;
  playLabel: string;
  pauseLabel: string;
  replayLabel: string;
  onVoicePlayingChange: (playing: boolean) => void;
  onOpenCelebration: () => void;
}

export function Finale({
  title,
  letter,
  voiceUrl,
  playLabel,
  pauseLabel,
  replayLabel,
  onVoicePlayingChange,
  onOpenCelebration,
}: FinaleProps) {
  const [letterFinished, setLetterFinished] = useState(false);

  return (
    <div className="scene-layer">
      <div
        className="scene-inner scene-centered"
        style={{
          paddingTop: 'calc(64px + var(--safe-top))',
          gap: 18,
        }}
      >
        <motion.div
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <SparkleIcon size={24} />
          <h2 className="heading-lg">{title}</h2>
        </motion.div>

        <Letter
          lines={letter}
          voiceUrl={voiceUrl}
          playLabel={playLabel}
          pauseLabel={pauseLabel}
          replayLabel={replayLabel}
          onVoicePlayingChange={onVoicePlayingChange}
          onEnded={() => setLetterFinished(true)}
        />

        {letterFinished ? (
          <motion.button
            type="button"
            className="btn-primary"
            style={{ minWidth: 225, marginTop: 6 }}
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            onClick={onOpenCelebration}
          >
            <SparkleIcon size={17} color="#FFFAF5" accent="#FFE4C7" />
            <span>2027 mein chalein?</span>
          </motion.button>
        ) : null}
      </div>
    </div>
  );
}
