import type { ManifestEntry } from '../types';
import { decryptToObjectUrl } from './crypto';

async function decodeImage(url: string): Promise<void> {
  await new Promise<void>((resolve) => {
    const img = new Image();
    img.src = url;
    if (typeof img.decode === 'function') {
      img.decode().then(() => resolve()).catch(() => resolve());
    } else {
      img.onload = () => resolve();
      img.onerror = () => resolve();
    }
  });
}

export async function preloadImageEntry(entry: ManifestEntry, key: CryptoKey): Promise<string> {
  const url = await decryptToObjectUrl(entry, key);
  await decodeImage(url);
  return url;
}

export async function preloadImageEntries(
  entries: ManifestEntry[],
  key: CryptoKey
): Promise<string[]> {
  return Promise.all(entries.map((entry) => preloadImageEntry(entry, key)));
}

export function revokeUrls(urls: Array<string | null | undefined>): void {
  for (const url of urls) {
    if (url && url.startsWith('blob:')) {
      URL.revokeObjectURL(url);
    }
  }
}
