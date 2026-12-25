import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, 'content');
const VAULT_DIR = path.join(ROOT, 'public', 'vault');
const ENV_LOCAL = path.join(ROOT, '.env.local');
const PBKDF2_ITERATIONS = 600_000;

function loadEnvLocal(): Record<string, string> {
  const vars: Record<string, string> = {};
  if (!fs.existsSync(ENV_LOCAL)) return vars;
  const lines = fs.readFileSync(ENV_LOCAL, 'utf8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    vars[key] = val;
  }
  return vars;
}

function getMime(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.mp3') return 'audio/mpeg';
  if (ext === '.m4a') return 'audio/mp4';
  if (ext === '.wav') return 'audio/wav';
  if (ext === '.json') return 'application/json';
  return 'application/octet-stream';
}

function randomBlobName(): string {
  return `${crypto.randomBytes(12).toString('hex')}.bin`;
}

function deriveAesKey(passwordDigits: string, salt: Buffer): Buffer {
  // Step 1: PBKDF2-SHA256 from DDMMYYYY password
  const passwordKey = crypto.pbkdf2Sync(
    Buffer.from(passwordDigits, 'utf8'),
    salt,
    PBKDF2_ITERATIONS,
    32,
    'sha256'
  );

  // Step 2: HKDF-SHA256 domain separation for static GitHub Pages mode
  const derived = crypto.hkdfSync(
    'sha256',
    passwordKey,
    salt,
    Buffer.from('new-year-2027-vault-v2-static', 'utf8'),
    32
  );
  return Buffer.from(derived);
}

function encryptBuffer(data: Buffer, key: Buffer): { blob: Buffer; iv: string } {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(data), cipher.final()]);
  const tag = cipher.getAuthTag();
  // Web Crypto AES-GCM expects ciphertext || authTag (16 bytes)
  return {
    blob: Buffer.concat([ciphertext, tag]),
    iv: iv.toString('base64'),
  };
}

function writeEncryptedFile(srcPath: string, key: Buffer): { file: string; iv: string; mime: string } {
  const data = fs.readFileSync(srcPath);
  const { blob, iv } = encryptBuffer(data, key);
  const file = randomBlobName();
  fs.writeFileSync(path.join(VAULT_DIR, file), blob);
  return {
    file,
    iv,
    mime: getMime(srcPath),
  };
}

function findFirstExisting(candidates: string[]): string | null {
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function main() {
  const fileEnv = loadEnvLocal();
  const rawPassword = process.env.PASSWORD ?? fileEnv.PASSWORD ?? '';

  const passwordDigits = rawPassword.replace(/\D/g, '');
  if (!/^\d{8}$/.test(passwordDigits)) {
    console.error('❌ PASSWORD must be 8 digits in DDMMYYYY format inside .env.local');
    process.exit(1);
  }

  const contentJsonPath = path.join(CONTENT_DIR, 'data', 'content.json');
  if (!fs.existsSync(contentJsonPath)) {
    console.error(`❌ Missing ${contentJsonPath}`);
    process.exit(1);
  }

  // Clean and recreate public/vault/
  fs.rmSync(VAULT_DIR, { recursive: true, force: true });
  fs.mkdirSync(VAULT_DIR, { recursive: true });

  const salt = crypto.randomBytes(16);
  const key = deriveAesKey(passwordDigits, salt);

  // Encrypt content.json
  const contentEntry = writeEncryptedFile(contentJsonPath, key);

  // Encrypt opening photo
  const openingSrc = findFirstExisting([
    path.join(CONTENT_DIR, 'photos', 'opening', 'opening.jpg'),
    path.join(CONTENT_DIR, 'photos', 'opening', 'opening.jpeg'),
    path.join(CONTENT_DIR, 'photos', 'opening', 'opening.png'),
    path.join(CONTENT_DIR, 'photos', 'opening', 'opening.webp'),
  ]);
  const openingEntry = openingSrc ? writeEncryptedFile(openingSrc, key) : null;

  // Encrypt timeline photos (01..15 sorted naturally)
  const timelineDir = path.join(CONTENT_DIR, 'photos', 'timeline');
  const timelineEntries: Array<{ file: string; iv: string; mime: string }> = [];
  if (fs.existsSync(timelineDir)) {
    const files = fs
      .readdirSync(timelineDir)
      .filter((f) => /\.(jpe?g|png|webp)$/i.test(f) && !f.startsWith('.'))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    for (const f of files) {
      timelineEntries.push(writeEncryptedFile(path.join(timelineDir, f), key));
    }
  }

  // Encrypt optional love-card flip photos (content/photos/cards/01..06.jpg)
  const cardsDir = path.join(CONTENT_DIR, 'photos', 'cards');
  const cardEntries: Array<{ file: string; iv: string; mime: string } | null> = [];
  for (let i = 1; i <= 6; i++) {
    const padded = String(i).padStart(2, '0');
    const cardSrc = findFirstExisting([
      path.join(cardsDir, `${padded}.jpg`),
      path.join(cardsDir, `${padded}.jpeg`),
      path.join(cardsDir, `${padded}.png`),
      path.join(cardsDir, `${padded}.webp`),
      path.join(cardsDir, `${i}.jpg`),
      path.join(cardsDir, `${i}.jpeg`),
      path.join(cardsDir, `${i}.png`),
      path.join(cardsDir, `${i}.webp`),
    ]);
    cardEntries.push(cardSrc ? writeEncryptedFile(cardSrc, key) : null);
  }

  // Encrypt apart pairs (1-me/1-her .. 3-me/3-her)
  const apartDir = path.join(CONTENT_DIR, 'photos', 'apart');
  const apartEntries: Array<{
    me: { file: string; iv: string; mime: string };
    her: { file: string; iv: string; mime: string };
  }> = [];
  if (fs.existsSync(apartDir)) {
    for (let i = 1; i <= 3; i++) {
      const meSrc = findFirstExisting([
        path.join(apartDir, `${i}-me.jpg`),
        path.join(apartDir, `${i}-me.jpeg`),
        path.join(apartDir, `${i}-me.png`),
        path.join(apartDir, `${i}-me.webp`),
      ]);
      const herSrc = findFirstExisting([
        path.join(apartDir, `${i}-her.jpg`),
        path.join(apartDir, `${i}-her.jpeg`),
        path.join(apartDir, `${i}-her.png`),
        path.join(apartDir, `${i}-her.webp`),
      ]);
      if (meSrc && herSrc) {
        apartEntries.push({
          me: writeEncryptedFile(meSrc, key),
          her: writeEncryptedFile(herSrc, key),
        });
      }
    }
  }

  // Encrypt audio files
  const musicSrc = findFirstExisting([
    path.join(CONTENT_DIR, 'audio', 'music.mp3'),
    path.join(CONTENT_DIR, 'audio', 'music.m4a'),
  ]);
  const voiceSrc = findFirstExisting([
    path.join(CONTENT_DIR, 'audio', 'voice.mp3'),
    path.join(CONTENT_DIR, 'audio', 'voice.m4a'),
  ]);

  const musicEntry = musicSrc ? writeEncryptedFile(musicSrc, key) : null;
  const voiceEntry = voiceSrc ? writeEncryptedFile(voiceSrc, key) : null;

  const manifest = {
    content: contentEntry,
    opening: openingEntry,
    timeline: timelineEntries,
    cards: cardEntries,
    apart: apartEntries,
    music: musicEntry,
    voice: voiceEntry,
  };

  const manifestEncrypted = encryptBuffer(Buffer.from(JSON.stringify(manifest), 'utf8'), key);
  const manifestFile = randomBlobName();
  fs.writeFileSync(path.join(VAULT_DIR, manifestFile), manifestEncrypted.blob);

  const meta = {
    version: 2,
    iterations: PBKDF2_ITERATIONS,
    salt: salt.toString('base64'),
    manifest: {
      file: manifestFile,
      iv: manifestEncrypted.iv,
    },
  };

  fs.writeFileSync(path.join(VAULT_DIR, 'meta.json'), JSON.stringify(meta, null, 2));

  console.log('✅ Static GitHub Pages vault encrypted into public/vault/');
  console.log(`   - content.json: encrypted`);
  console.log(`   - opening photo: ${openingEntry ? 'encrypted' : 'not found'}`);
  console.log(`   - timeline photos: ${timelineEntries.length}`);
  console.log(`   - card photos: ${cardEntries.filter(Boolean).length} / 6`);
  console.log(`   - apart pairs: ${apartEntries.length}`);
  console.log(`   - music.mp3: ${musicEntry ? 'encrypted' : 'not found'}`);
  console.log(`   - voice.mp3: ${voiceEntry ? 'encrypted' : 'not found'}`);
}

main();
