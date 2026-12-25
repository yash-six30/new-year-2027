# New Year 2027 Surprise Website

A soft, cozy, mobile-only animated single-page surprise site locked until **31 Dec 2026, 11:55 PM IST** (`UNLOCK_AT=2026-12-31T23:55:00+05:30`) and protected by real **AES-256-GCM** encryption + server-side time gating.

## Folder Structure

```
/
├─ api/unlock.ts            # Serverless time gate (releases TIME_SECRET after UNLOCK_AT)
├─ content/                 # PRIVATE OWNER CONTENT (git-ignored)
│  ├─ photos/opening/       # opening.jpg
│  ├─ photos/timeline/      # 01.jpg .. 15.jpg
│  ├─ photos/apart/         # 1-me.jpg, 1-her.jpg .. 3-me.jpg, 3-her.jpg
│  ├─ audio/music.mp3       # background music (infinite soft loop)
│  ├─ audio/voice.mp3       # narrated letter voice track (14 lines)
│  └─ data/content.json     # all captions, cards, games, 14-line letter
├─ scripts/encrypt.ts       # encrypts content/ -> public/vault/
├─ tools/timing.html        # local-only tap-to-timestamp letter tool
├─ public/vault/            # encrypted blobs + meta.json only
├─ src/
│  ├─ components/           # Countdown, PasswordGate, Petals, PhotoCard, Letter, MuteButton, LockBackground
│  ├─ scenes/               # Opening, Timeline, CatchHearts, Love, LoveQuestion, Apart, Coupons, Finale
│  ├─ lib/                  # crypto.ts, preload.ts, audio.ts
│  ├─ data/publicUi.ts      # pre-unlock Hinglish strings only
│  └─ styles/theme.css      # mobile-only shell (max-width: 430px) + palette
├─ .env.example
├─ vercel.json
└─ README.md
```

## 1. Required Assets (`content/`)

- **Photos (22 total, JPEG recommended, <500 KB each):**
  - `content/photos/opening/opening.jpg` (`4:5`)
  - `content/photos/timeline/01.jpg` through `15.jpg` (`4:5` or `1:1`)
  - `content/photos/apart/1-me.jpg`, `1-her.jpg`, `2-me.jpg`, `2-her.jpg`, `3-me.jpg`, `3-her.jpg` (`3:4`)
- **Audio:**
  - `content/audio/music.mp3` (already copied)
  - `content/audio/voice.mp3` (narration for the 14 lines in `content/data/content.json`)
- **Lock screen:** No `lock.jpg` needed — uses an animated CSS/SVG cozy backdrop.

## 2. Timestamp the Letter (`tools/timing.html`)

1. Open `tools/timing.html` directly in your browser.
2. Load `content/audio/voice.mp3` and `content/data/content.json`.
3. Press **Play**, tap **Space** (or the big button) at the start of each of the 14 lines.
4. Export/copy the updated JSON and replace `content/data/content.json`.

## 3. Configure Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Generate a 32-byte random `TIME_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Fill in `.env.local`:
- `PASSWORD=` (her birthday as `DDMMYYYY`, e.g. `05032001`, years `1990–2010`)
- `TIME_SECRET=` (the 64-char hex string above)
- `UNLOCK_AT=2026-12-31T23:55:00+05:30`

> **Never commit `.env.local`, and NEVER add `PASSWORD` to Vercel.**

## 4. Encrypt Content

```bash
npm run encrypt
```

This encrypts every file in `content/` with PBKDF2-SHA256 (600,000 iterations) + HKDF (`TIME_SECRET`) + AES-256-GCM (fresh IV per file, random filenames) and outputs `public/vault/`.

## 5. Local Testing

- Run `npm run dev` to preview the UI (for testing unlock locally with a past date, temporarily set a past `UNLOCK_AT` in `.env.local` and run with `vercel dev` or mock `/api/unlock`).
- Always restore the real `UNLOCK_AT` and `TIME_SECRET` before final encryption and deploy.

## 6. Deploy with Vercel CLI

1. Set environment variables in Vercel Dashboard (or `vercel env add`):
   - `UNLOCK_AT=2026-12-31T23:55:00+05:30`
   - `TIME_SECRET=<same 64-char hex as .env.local>`
   - **Do NOT set `PASSWORD` in Vercel.**
2. Run `npm run encrypt` with real content & secrets.
3. Run `npm run build` to verify zero errors.
4. Deploy: `vercel --prod`.
