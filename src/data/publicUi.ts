export interface PublicUi {
  countdown: string;
  countdownSub: string;
  gateTitle: string;
  gateHint: string;
  gateButton: string;
  wrong: string[];
  loading: string;
}

/**
 * Only pre-unlock strings belong here.
 * All personal text, captions, letter, and photos stay encrypted in public/vault/.
 */
export const PUBLIC_UI: PublicUi = {
  countdown: 'Ruko ruko, paglu! Surprise abhi pak raha hai 🍲',
  countdownSub: 'Jhaankna mana hai 👀',
  gateTitle: 'Pehle saabit karo ki tum hi meri jaan ho',
  gateHint: 'Wo din jab duniya ko meri cutuu mili 🎂',
  gateButton: 'Kholo na',
  wrong: [
    'Apna hi birthday bhool gayi? Bumpitti milegi 😏',
    'Phir se try karo, sweetu',
    'Itna bhi mat satao, babu',
  ],
  loading: 'Ek second, yaadein aa rahi hain...',
};
