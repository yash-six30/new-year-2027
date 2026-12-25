export interface LetterLine {
  start: number | null;
  end: number | null;
  text: string;
}

export interface LoveCardItem {
  front: string;
  back: string;
}

export interface VaultContent {
  ui: {
    countdown: string;
    countdownSub: string;
    gateTitle: string;
    gateHint: string;
    gateButton: string;
    wrong: string[];
    begin: string;
    next: string;
    loading: string;
    play: string;
    pause: string;
    replay: string;
    nextVisit: string;
  };
  opening: {
    title: string;
    line: string;
  };
  timelineCaptions: string[];
  loveCards: LoveCardItem[];
  apart: string[];
  games: {
    hearts: {
      intro: string;
      win: string;
    };
    question: {
      ask: string;
      yes: string;
      no: string;
      noTaps: string[];
      win: string;
    };
    coupons: {
      intro: string;
      items: string[];
    };
  };
  finale: {
    title: string;
    end: string;
  };
  nextVisit: string | null;
  letter: LetterLine[];
}

export interface ManifestEntry {
  file: string;
  iv: string; // base64 12-byte IV
  mime: string;
}

export interface VaultManifest {
  content: ManifestEntry;
  opening: ManifestEntry | null;
  timeline: ManifestEntry[];
  cards: Array<ManifestEntry | null>;
  apart: Array<{
    me: ManifestEntry;
    her: ManifestEntry;
  }>;
  music: ManifestEntry | null;
  voice: ManifestEntry | null;
}

export interface VaultMeta {
  version: number;
  iterations: number;
  salt: string; // base64 16-byte salt
  manifest: {
    file: string;
    iv: string; // base64 12-byte IV
  };
}

export type SceneId =
  | 'countdown'
  | 'gate'
  | 'unlockCountdown'
  | 'opening'
  | 'timeline'
  | 'hearts'
  | 'love'
  | 'question'
  | 'apart'
  | 'coupons'
  | 'finale'
  | 'celebration';
