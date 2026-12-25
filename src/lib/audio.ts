/**
 * Web Audio controller for background music.
 * Uses GainNode so volume & linear ducking work reliably on iOS Safari (which ignores audio.volume).
 * - Infinite loop
 * - Soft base volume (~0.20)
 * - Linear fade down to very minimum (~0.025) while narrated letter plays
 * - Supports unlocking AudioContext on the first tap for reliable auto-play
 * - Manual mute/unmute toggle
 */
const SOFT_BASE_GAIN = 0.2;
const MIN_DUCKED_GAIN = 0.025;

export class BackgroundMusicPlayer {
  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private element: HTMLAudioElement | null = null;
  private source: MediaElementAudioSourceNode | null = null;
  private isMuted = false;
  private isDucked = false;
  private started = false;

  /**
   * Call inside any user click/tap handler (e.g. PasswordGate "Kholo na")
   * so browsers allow auto-playing as soon as the decrypted audio attaches.
   */
  unlockContext(): void {
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
    } catch {
      // Ignore if AudioContext cannot be created yet
    }
  }

  attachUrl(objectUrl: string): void {
    if (this.element) {
      this.element.pause();
      this.element.src = '';
    }
    const audio = new Audio();
    audio.src = objectUrl;
    audio.loop = true; // never-ending loop
    audio.preload = 'auto';
    audio.crossOrigin = 'anonymous';
    audio.setAttribute('playsinline', 'true');
    this.element = audio;
    this.source = null;
  }

  private ensureGraph(): void {
    if (!this.element) return;
    this.unlockContext();
    if (!this.ctx) return;
    if (!this.gainNode) {
      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.value = 0;
      this.gainNode.connect(this.ctx.destination);
    }
    if (!this.source) {
      this.source = this.ctx.createMediaElementSource(this.element);
      this.source.connect(this.gainNode);
    }
  }

  async start(): Promise<void> {
    if (!this.element) return;
    try {
      this.ensureGraph();
      if (this.ctx && this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      await this.element.play();
      this.started = true;
      this.linearFadeToTarget(1.2);
    } catch {
      // Browser may block autoplay before a user gesture; retried on next tap or mute toggle
    }
  }

  setDucked(ducked: boolean): void {
    this.isDucked = ducked;
    if (!this.started) return;
    // Linear fade down to very minimum while letter plays, smooth linear fade back up after
    this.linearFadeToTarget(ducked ? 1.25 : 1.4);
  }

  toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (!this.started && !this.isMuted) {
      void this.start();
    } else {
      this.linearFadeToTarget(0.3);
    }
    return this.isMuted;
  }

  getMuted(): boolean {
    return this.isMuted;
  }

  private linearFadeToTarget(durationSec: number): void {
    if (!this.ctx || !this.gainNode) return;
    const target = this.isMuted ? 0 : this.isDucked ? MIN_DUCKED_GAIN : SOFT_BASE_GAIN;
    const now = this.ctx.currentTime;
    this.gainNode.gain.cancelScheduledValues(now);
    this.gainNode.gain.setValueAtTime(this.gainNode.gain.value, now);
    this.gainNode.gain.linearRampToValueAtTime(target, now + durationSec);
  }

  dispose(): void {
    if (this.element) {
      this.element.pause();
      this.element.src = '';
      this.element = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.gainNode = null;
      this.source = null;
    }
    this.started = false;
  }
}
