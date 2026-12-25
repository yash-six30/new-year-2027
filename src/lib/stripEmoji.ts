/**
 * Strips pictographic emojis so the UI renders clean cute SVGs instead,
 * while preserving the owner's exact Hinglish text.
 */
export function stripEmoji(text: string): string {
  return text
    .replace(/\p{Extended_Pictographic}/gu, '')
    .replace(/\uFE0F/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
