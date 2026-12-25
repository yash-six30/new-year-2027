import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Countdown } from './components/Countdown';
import { FullscreenButton } from './components/FullscreenButton';
import { FullscreenToast } from './components/FullscreenToast';
import { LockBackground } from './components/LockBackground';
import { MuteButton } from './components/MuteButton';
import { PasswordGate } from './components/PasswordGate';
import { Petals } from './components/Petals';
import { PUBLIC_UI } from './data/publicUi';
import { BackgroundMusicPlayer } from './lib/audio';
import { decryptToObjectUrl, unlockVault } from './lib/crypto';
import { preloadImageEntries, preloadImageEntry, revokeUrls } from './lib/preload';
import { Apart } from './scenes/Apart';
import { CatchHearts } from './scenes/CatchHearts';
import { Celebration } from './scenes/Celebration';
import { Coupons } from './scenes/Coupons';
import { Finale } from './scenes/Finale';
import { Love } from './scenes/Love';
import { LoveQuestion } from './scenes/LoveQuestion';
import { Opening } from './scenes/Opening';
import { Timeline } from './scenes/Timeline';
import { UnlockCountdown } from './scenes/UnlockCountdown';
import type { SceneId, VaultContent, VaultManifest } from './types';

const UNLOCK_AT = '2026-12-31T23:55:00+05:30';

export default function App() {
  const [scene, setScene] = useState<SceneId>('countdown');
  const [remainingMs, setRemainingMs] = useState(0);
  const [gateError, setGateError] = useState<string | null>(null);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);
  const [isUnlocking, setIsUnlocking] = useState(false);

  // Kept strictly in memory (never stored in localStorage/sessionStorage)
  const vaultKeyRef = useRef<CryptoKey | null>(null);
  const [manifest, setManifest] = useState<VaultManifest | null>(null);
  const [content, setContent] = useState<VaultContent | null>(null);

  // Preloaded object URLs for each photo screen
  const [openingPhoto, setOpeningPhoto] = useState<string | null>(null);
  const [timelinePhotos, setTimelinePhotos] = useState<Array<string | null>>([]);
  const [cardPhotos, setCardPhotos] = useState<Array<string | null>>([]);
  const [apartPairs, setApartPairs] = useState<Array<{ me: string | null; her: string | null }>>([]);
  const [voiceUrl, setVoiceUrl] = useState<string | null>(null);

  // Background music player (auto-play on loop + very soft linear ducking + manual mute)
  const musicPlayerRef = useRef<BackgroundMusicPlayer>(new BackgroundMusicPlayer());
  const [musicMuted, setMusicMuted] = useState(false);
  const [musicReady, setMusicReady] = useState(false);
  const musicUrlRef = useRef<string | null>(null);

  // Local dev starts straight on password screen for testing; production enforces UNLOCK_AT
  const checkUnlockTime = useCallback(() => {
    if (import.meta.env.DEV) {
      setRemainingMs(0);
      setScene('gate');
      return;
    }
    const ms = Math.max(0, Date.parse(UNLOCK_AT) - Date.now());
    setRemainingMs(ms);
    setScene(ms > 0 ? 'countdown' : 'gate');
  }, []);

  useEffect(() => {
    checkUnlockTime();
    const player = musicPlayerRef.current;
    return () => {
      player.dispose();
      revokeUrls([musicUrlRef.current]);
    };
  }, [checkUnlockTime]);

  const handleUnlockSubmit = async (digits: string) => {
    if (!globalThis.crypto?.subtle) {
      setGateError('Open on http://localhost:5173 or HTTPS (browser blocked Web Crypto).');
      return;
    }

    // Unlock AudioContext immediately inside this user tap so music auto-plays seamlessly!
    musicPlayerRef.current.unlockContext();

    setIsUnlocking(true);
    setGateError(null);

    try {
      const unlocked = await unlockVault(digits);
      vaultKeyRef.current = unlocked.key;
      setManifest(unlocked.manifest);
      setContent(unlocked.content);

      // Preload opening photo
      if (unlocked.manifest.opening) {
        preloadImageEntry(unlocked.manifest.opening, unlocked.key)
          .then(setOpeningPhoto)
          .catch(() => {});
      }

      // Decrypt & auto-play background music immediately on loop
      if (unlocked.manifest.music) {
        decryptToObjectUrl(unlocked.manifest.music, unlocked.key)
          .then((url) => {
            musicUrlRef.current = url;
            musicPlayerRef.current.attachUrl(url);
            setMusicReady(true);
            void musicPlayerRef.current.start();
          })
          .catch(() => {});
      }

      // Show 3 -> 2 -> 1 confetti countdown right after entering the password
      setScene('unlockCountdown');
    } catch (err) {
      if (import.meta.env.DEV) {
        console.error('Unlock error:', err);
      }
      const isNetworkOrMissing =
        err instanceof Error &&
        (err.message.includes('Vault not found') || err.message.includes('Failed to fetch'));
      if (isNetworkOrMissing) {
        setGateError('Vault files not found. Restart dev server or re-run npm run encrypt.');
      } else {
        const idx = wrongAttempts % PUBLIC_UI.wrong.length;
        setGateError(PUBLIC_UI.wrong[idx]);
        setWrongAttempts((c) => c + 1);
      }
      setShakeKey((k) => k + 1);
    } finally {
      setIsUnlocking(false);
    }
  };

  // Preload upcoming screens just before she arrives on them, and revoke previous ones
  useEffect(() => {
    const key = vaultKeyRef.current;
    if (!key || !manifest) return;

    if (
      (scene === 'unlockCountdown' || scene === 'opening') &&
      timelinePhotos.length === 0 &&
      manifest.timeline.length > 0
    ) {
      void preloadImageEntries(manifest.timeline, key)
        .then(setTimelinePhotos)
        .catch(() => {});
    }

    if (scene === 'hearts') {
      if (openingPhoto) {
        revokeUrls([openingPhoto]);
        setOpeningPhoto(null);
      }
      if (cardPhotos.length === 0 && manifest.cards && manifest.cards.some(Boolean)) {
        Promise.all(
          manifest.cards.map((entry) => (entry ? preloadImageEntry(entry, key) : Promise.resolve(null)))
        )
          .then(setCardPhotos)
          .catch(() => {});
      }
    }

    if (scene === 'love' && timelinePhotos.length > 0) {
      revokeUrls(timelinePhotos);
      setTimelinePhotos([]);
    }

    if (scene === 'question' && apartPairs.length === 0 && manifest.apart.length > 0) {
      Promise.all(
        manifest.apart.map(async (pair) => ({
          me: await preloadImageEntry(pair.me, key),
          her: await preloadImageEntry(pair.her, key),
        }))
      )
        .then(setApartPairs)
        .catch(() => {});
    }

    if (scene === 'apart' && cardPhotos.length > 0) {
      revokeUrls(cardPhotos);
      setCardPhotos([]);
    }

    if (scene === 'coupons') {
      if (apartPairs.length > 0) {
        revokeUrls(apartPairs.flatMap((p) => [p.me, p.her]));
        setApartPairs([]);
      }
      if (manifest.voice && !voiceUrl) {
        decryptToObjectUrl(manifest.voice, key)
          .then(setVoiceUrl)
          .catch(() => {});
      }
    }
  }, [scene, manifest, openingPhoto, timelinePhotos.length, cardPhotos.length, apartPairs.length, voiceUrl]);

  const handleToggleMute = () => {
    const muted = musicPlayerRef.current.toggleMute();
    setMusicMuted(muted);
  };

  const isLocked = scene === 'countdown' || scene === 'gate';

  return (
    <div className="app-stage">
      {/* Soft ambient orbs visible on desktop around the centered mobile view */}
      <div className="stage-orb stage-orb-1" aria-hidden="true" />
      <div className="stage-orb stage-orb-2" aria-hidden="true" />

      {/* Strictly mobile-only shell (edge-to-edge on phones, centered on desktop) */}
      <main className="mobile-shell">
        <LockBackground />
        {scene !== 'celebration' && (
          <Petals count={isLocked ? 14 : 10} variant={scene === 'finale' ? 'hearts' : 'mixed'} />
        )}
        <div className="paper-grain" aria-hidden="true" />

        {/* Optional full-screen toggle & startup toast on mobile + persistent mute/unmute */}
        <FullscreenButton />
        <FullscreenToast />
        {!isLocked && musicReady ? (
          <MuteButton muted={musicMuted} onToggle={handleToggleMute} />
        ) : null}

        <AnimatePresence mode="wait">
          <motion.div
            key={scene}
            style={{ position: 'absolute', inset: 0, zIndex: 10 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: 'easeInOut' }}
          >
            {scene === 'countdown' && (
              <Countdown initialRemainingMs={remainingMs} onReachedZero={checkUnlockTime} />
            )}

            {scene === 'gate' && (
              <PasswordGate
                onSubmitPassword={handleUnlockSubmit}
                errorText={gateError}
                isUnlocking={isUnlocking}
                shakeKey={shakeKey}
              />
            )}

            {scene === 'unlockCountdown' && (
              <UnlockCountdown onComplete={() => setScene('opening')} />
            )}

            {scene === 'opening' && content && (
              <Opening
                title={content.opening.title}
                line={content.opening.line}
                beginLabel={content.ui.begin}
                loadingLabel={content.ui.loading}
                photoUrl={openingPhoto}
                onBegin={() => {
                  void musicPlayerRef.current.start();
                  setScene('timeline');
                }}
              />
            )}

            {scene === 'timeline' && content && (
              <Timeline
                captions={content.timelineCaptions}
                photos={timelinePhotos}
                nextLabel={content.ui.next}
                loadingLabel={content.ui.loading}
                onNext={() => setScene('hearts')}
              />
            )}

            {scene === 'hearts' && content && (
              <CatchHearts
                intro={content.games.hearts.intro}
                winText={content.games.hearts.win}
                nextLabel={content.ui.next}
                onNext={() => setScene('love')}
              />
            )}

            {scene === 'love' && content && (
              <Love
                cards={content.loveCards}
                cardPhotos={cardPhotos}
                nextLabel={content.ui.next}
                onNext={() => setScene('question')}
              />
            )}

            {scene === 'question' && content && (
              <LoveQuestion
                ask={content.games.question.ask}
                yesLabel={content.games.question.yes}
                noLabel={content.games.question.no}
                noTaps={content.games.question.noTaps}
                winText={content.games.question.win}
                nextLabel={content.ui.next}
                onNext={() => setScene('apart')}
              />
            )}

            {scene === 'apart' && content && (
              <Apart
                captions={content.apart}
                pairs={apartPairs}
                nextLabel={content.ui.next}
                loadingLabel={content.ui.loading}
                onNext={() => setScene('coupons')}
              />
            )}

            {scene === 'coupons' && content && (
              <Coupons
                intro={content.games.coupons.intro}
                items={content.games.coupons.items}
                nextLabel={content.ui.next}
                onNext={() => setScene('finale')}
              />
            )}

            {scene === 'finale' && content && (
              <Finale
                title={content.finale.title}
                letter={content.letter}
                voiceUrl={voiceUrl}
                playLabel={content.ui.play}
                pauseLabel={content.ui.pause}
                replayLabel={content.ui.replay}
                onVoicePlayingChange={(playing) => musicPlayerRef.current.setDucked(playing)}
                onOpenCelebration={() => setScene('celebration')}
              />
            )}

            {scene === 'celebration' && content && (
              <Celebration
                endLine={content.finale.end}
                nextVisitLabel={content.ui.nextVisit}
                nextVisitDate={content.nextVisit}
                onReplayLetter={() => setScene('finale')}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
