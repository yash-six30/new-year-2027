# Build spec: New Year surprise website

## 0. Instructions for the agent
Create and set up this project from scratch, following the phases in section 9. Create every folder and placeholder file, so the owner only has to drop in content. Ask before changing the security design. Never commit or deploy raw photos, audio, text or secrets.

## 1. Goal
A soft, cozy, richly animated, mobile-first single-page website for the owner's long-distance girlfriend. It stays locked until **31 Dec 2026, 11:55 PM**, then needs a password only she knows.

`UNLOCK_AT=2026-12-31T23:55:00+05:30`

The +05:30 offset is India time. **Owner: change it if "11:55 PM" means her local time.**

## 2. Stack
- Vite + React + TypeScript
- Framer Motion for animations, canvas-confetti for the finale
- Web Crypto API (AES-256-GCM, PBKDF2-SHA256)
- Vercel: static hosting plus one serverless function

## 3. Folder structure
```
/
├─ api/unlock.ts            # returns server time; releases secret after UNLOCK_AT
├─ content/                 # OWNER FILLS THIS. Git-ignored
│  ├─ photos/opening/       # lock.jpg, opening.jpg
│  ├─ photos/timeline/      # 01.jpg to 15.jpg
│  ├─ photos/apart/         # 1-me.jpg, 1-her.jpg, ... 3-her.jpg
│  ├─ audio/music.mp3
│  ├─ audio/voice.mp3
│  └─ data/content.json     # name, captions, cards, letter with timings, next visit
├─ scripts/encrypt.ts       # content/ -> public/vault/
├─ tools/timing.html        # local only: tap to timestamp letter lines
├─ public/vault/            # generated encrypted files only
├─ src/
│  ├─ components/           # Countdown, PasswordGate, Petals, PhotoCard, Letter
│  ├─ scenes/               # Opening, Timeline, Love, Apart, Finale
│  ├─ lib/                  # crypto.ts, preload.ts, audio.ts
│  ├─ styles/theme.css
│  └─ App.tsx
├─ .env.example
├─ .gitignore               # content/, .env*
├─ vercel.json
└─ README.md                # how to add files, encrypt, test, deploy
```
Include a sample `content.json` with placeholders for every field.

## 4. Security design (required)
A timer or password check written only in front-end code can be bypassed from inspect element. Use encryption instead.

1. `scripts/encrypt.ts` reads `PASSWORD` and `TIME_SECRET` (32 random bytes) from `.env.local`.
2. Derive a key with PBKDF2-SHA256 (at least 600,000 iterations, random salt) from the password, then combine it with `TIME_SECRET` using HKDF.
3. Encrypt **every** photo, audio file and `content.json` with AES-256-GCM, a fresh IV per file. Use random output filenames. Only the salt and an encrypted manifest go alongside them.
4. `api/unlock.ts` uses **server time**. Before `UNLOCK_AT` it returns only the time remaining. After it, it also returns `TIME_SECRET`. Send `Cache-Control: no-store`.
5. The browser derives the key from her typed password. A failed decryption means a wrong password: show a gentle shake and message.
6. Never store the password anywhere in code, the repository or browser storage. Keep the key in memory only.
7. The password is a date the owner sets in `.env.local`, in DDMMYYYY form. The input accepts digits only; strip spaces, slashes and dashes before deriving the key, and show "DD / MM / YYYY" as the placeholder.

Result: before the unlock time, or without the password, inspect element shows only encrypted data. After unlocking, whoever is viewing can see the content; no website can prevent that. Blocking right-click or dev tools adds no real protection, so do not do it.

## 5. No page skipping
- One URL only. Scenes are React state, not routes.
- `vercel.json` redirects all unknown paths to `/`.
- Refreshing returns to the lock screen.
- Direct links to vault files give only encrypted data.

## 6. Screens
1. **Countdown:** days, hours, minutes, seconds, synced to server time. No password box until it reaches zero.
2. **Password gate:** a hint written by the owner (stored unencrypted, so it must not give away the answer).
3. **Opening:** "Our 2026", her name, one line, and a "Begin" button. This tap starts the music, since browsers block autoplay.
4. **Timeline:** 12–15 photos as polaroids with captions, revealed on scroll.
5. **Things I love:** 6 flip cards.
6. **While we were apart:** 3 side-by-side photo pairs.
7. **Finale:** the narrated letter, then a countdown to the next visit (hide if no date) and soft confetti.

**Image caching:** while she is on the screen just before each photo screen, fetch and decrypt that screen's images into object URLs and call `img.decode()`. Show a small heart loader only if not ready. Revoke URLs when no longer needed.

## 7. Narrated letter
- `content.json` holds `letter: [{ "start": 0.0, "end": 3.2, "text": "..." }]`.
- Drive the reveal from `voice.currentTime`, not timers, so pause and resume stay in sync. Reveal words progressively within each line's time range and auto-scroll.
- Fade music down to about 15% while the voice plays, and back up afterwards. Use Web Audio gain nodes, because iPhones ignore `audio.volume`.
- Provide play, pause and replay buttons.
- `tools/timing.html`: load the voice file and letter text, tap a key at the start of each line, export the JSON.

## 8. Look and motion
- Palette: cream `#FFF6EC`, blush `#F4C7C3`, terracotta `#C9785D`, cocoa `#4A342E`.
- Fonts: a handwritten face for headings (Caveat), a soft serif for text (Lora).
- Rounded corners, warm shadows, subtle paper grain.
- Animations: floating hearts and petals, scene cross-fades, polaroids settling with a slight tilt, card flips, typewriter opening, glowing countdown.
- Keep 60 fps on a mid-range phone; animate only transform and opacity; respect reduced-motion.

## 9. Build phases
1. Set up the project, folders, placeholders and README.
2. Encryption script, unlock API and lock screens. Test these first.
3. Scenes with placeholder content.
4. Audio, letter sync and timing tool.
5. Animation polish.
6. Owner adds content, then encrypt and deploy with the Vercel CLI. Set `UNLOCK_AT` and `TIME_SECRET` in Vercel. Never set `PASSWORD` there.

## 10. Acceptance tests
- Changing the device clock does not unlock the site.
- Before unlock time, no network response contains `TIME_SECRET`.
- The built output and repository contain no password, secret or readable content.
- A wrong password reveals nothing; typed URLs land on the lock screen.
- Works on iPhone Safari and Android Chrome, including audio.
- Letter stays in sync after pause and replay.

Test with a past `UNLOCK_AT` in local or preview only, using a separate test `TIME_SECRET` and test content. Restore the real values before release.

## 11. Updates (these override anything above)
- **Language:** all visible text is Hinglish in Roman script, taken from `content/data/content.json` (supplied by the owner). Do not rewrite it. The `ui` strings shown before unlock (countdown and gate) go in a public file; everything else stays encrypted.
- **Password input:** a cozy date picker (day, month, year wheels, years 1990 to 2010, no preselected date). Convert the choice to DDMMYYYY before deriving the key. No text box.
- **Keep it interactive:**
  - After the timeline: catch 10 falling hearts.
  - After the love cards: the "pyaar karti ho?" question, where the "Nahi" button runs away.
  - Before the finale: pick one of three gift coupons.
  - Never trap her: add a skip link if a game takes over 30 seconds.
- **Letter timings:** `start` and `end` are null until set with `tools/timing.html`.
