import type { ManifestEntry, VaultContent, VaultManifest, VaultMeta } from '../types';

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

export async function deriveVaultKey(
  passwordDigits: string,
  saltB64: string,
  iterations: number
): Promise<CryptoKey> {
  const cleanDigits = passwordDigits.replace(/[\s/\-]/g, '');
  if (!/^\d{8}$/.test(cleanDigits)) {
    throw new Error('Invalid date format');
  }

  const salt = base64ToBytes(saltB64);
  const enc = new TextEncoder();

  const baseKey = await crypto.subtle.importKey(
    'raw',
    toArrayBuffer(enc.encode(cleanDigits)),
    'PBKDF2',
    false,
    ['deriveBits']
  );

  const passwordBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: toArrayBuffer(salt),
      iterations,
      hash: 'SHA-256',
    },
    baseKey,
    256
  );

  const hkdfKey = await crypto.subtle.importKey('raw', passwordBits, 'HKDF', false, ['deriveKey']);

  return crypto.subtle.deriveKey(
    {
      name: 'HKDF',
      hash: 'SHA-256',
      salt: toArrayBuffer(salt),
      info: toArrayBuffer(enc.encode('new-year-2027-vault-v2-static')),
    },
    hkdfKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );
}

function vaultUrl(filename: string): string {
  return `./vault/${filename}`;
}

async function fetchEncryptedBlob(file: string): Promise<ArrayBuffer> {
  const res = await fetch(vaultUrl(file), { cache: 'force-cache' });
  if (!res.ok) {
    throw new Error(`Failed to fetch vault asset: ${file}`);
  }
  return res.arrayBuffer();
}

export async function decryptBytes(
  file: string,
  ivB64: string,
  key: CryptoKey
): Promise<ArrayBuffer> {
  const cipherBuffer = await fetchEncryptedBlob(file);
  const iv = base64ToBytes(ivB64);
  return crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: toArrayBuffer(iv) },
    key,
    cipherBuffer
  );
}

export async function decryptToObjectUrl(entry: ManifestEntry, key: CryptoKey): Promise<string> {
  const plain = await decryptBytes(entry.file, entry.iv, key);
  const blob = new Blob([plain], { type: entry.mime });
  return URL.createObjectURL(blob);
}

export async function unlockVault(
  passwordDigits: string
): Promise<{
  key: CryptoKey;
  manifest: VaultManifest;
  content: VaultContent;
}> {
  const metaRes = await fetch(vaultUrl('meta.json'), { cache: 'no-store' });
  if (!metaRes.ok) {
    throw new Error('Vault not found');
  }
  const meta = (await metaRes.json()) as VaultMeta;

  const key = await deriveVaultKey(passwordDigits, meta.salt, meta.iterations);

  const manifestBuffer = await decryptBytes(meta.manifest.file, meta.manifest.iv, key);
  const manifest = JSON.parse(new TextDecoder().decode(manifestBuffer)) as VaultManifest;

  const contentBuffer = await decryptBytes(manifest.content.file, manifest.content.iv, key);
  const content = JSON.parse(new TextDecoder().decode(contentBuffer)) as VaultContent;

  return { key, manifest, content };
}
