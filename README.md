# Little Math Adventure 🐰➕

A playful, installable math game for children aged 3–4. Children learn counting, adding, taking away, equal groups (early multiplication) and fair sharing (early division) by tapping, dragging, listening and watching cartoon animals. It works in English and Khmer (ខ្មែរ), runs on phones, tablets and computers, and keeps working offline.

- No sign-up, no ads, no external links, no timers, no lost stars.
- Voice instructions, so children do not need to read.
- A protected Parent Mode with progress, history, settings and learning controls.
- Everything is stored on the device. No names, photos or locations are collected.

The original product brief is kept in [docs/PROJECT_BRIEF.md](docs/PROJECT_BRIEF.md).

---

## Quick start

You need **Node.js 20 or newer** (tested with Node 22).

```bash
npm install      # install dependencies
npm run dev      # development server at http://localhost:3000
npm run build    # production build
npm start        # serve the production build at http://localhost:3000
```

Offline mode and app installation only work with the production build (`npm run build && npm start`), because the service worker is registered only in production.

To try it on a phone on the same Wi-Fi, run `npm start` and open `http://<your-computer-ip>:3000`. Installation and offline mode need HTTPS on real devices, so for that use a deployment (see below).

### Other scripts

| Command | What it does |
| --- | --- |
| `npm test` | Unit tests: math engine (thousands of generated questions), rewards, difficulty, translations |
| `npm run typecheck` | TypeScript check |
| `npm run test:e2e` | Full browser test (needs `npm run build` first and Microsoft Edge or Chrome installed). It plays every activity and mini-game to the end, tests touch dragging, Khmer, parent mode and offline mode. Screenshots go to `test-results/` |
| `npm run voice` | Regenerates the natural English + Khmer voice clips (edge-tts + ffmpeg); `voice:missing` resumes, `voice:windows` uses offline Windows voices instead |
| `npm run voice:manifest` | Rebuilds the voice manifest after you add or replace recordings |
| `npm run icons` | Re-renders the app icons from `public/icons/icon.svg` |

---

## What's inside

### Worlds (learning modules)

| # | World | Math | Host | Activities |
|---|---|---|---|---|
| 1 | Number Meadow | Counting 1–3, 1–5, 1–10 | Chick | Count to 3 · Count to 5 · Count to 10 · Find the Group |
| 2 | Fruit Garden | Addition | Rabbit | Count and Add · Drag and Combine · Help the Rabbit · Choose the Answer · Missing Number (1 + ? = 3) · Fruit Basket Challenge |
| 3 | Animal Forest | Subtraction | Monkey | Monkey Eats Bananas · Remove the Apples · Birds Fly Away · Count Remaining Stars · Find Missing Number · Animal Forest Challenge |
| 4 | Hundred Pond (level 6) | Counting 1–100 | Frog | Frog Hop to 20 / 50 / 100 · Bubble Pop · Big Bubble Pop · Count by Tens · Number Train · Tens and Ones · Which is Bigger? · Hundred Board · Rocket Countdown · Pond Challenge |
| 5 | Toy Factory | Multiplication as equal groups | Bear | Two Baskets · Toy Boxes · Flower Garden · Cookie Plates · Build Equal Groups · Toy Factory Challenge |
| 6 | Candy Party | Division as fair sharing | Panda | Share Candies · Share Cookies · Give Apples to Friends · Distribute Toys · Is It Fair? · Candy Party Challenge |

The brief listed four worlds. Number Meadow was added in front of them so that curriculum levels 1–3 (counting) have their own home.

Each world has its own illustrated scene, music, animated host, introduction, progress bar, stars, and a set of games that are all open from the start, so children can pick whatever looks fun. The next world opens after two activities in the previous one are finished. Parents can open any level at any time.

The **× and ÷ symbols** only appear once the child has finished two activities in that world with pictures alone. Until then the game shows "2 groups of 3" and "6 shared by 2".

### Mini games (10, each with a different way to play)

| Game | How it plays |
|---|---|
| Count the Animals | Animals walk in; tap each one to count it |
| Fruit Basket | Sort mixed fruit into the right baskets, then count one basket |
| Number Matching | Tap a group of objects, then its number |
| Number Train | Drag the missing number balloon onto the train (1, 2, _, 4) |
| Find the Difference | Compare before/after pictures: how many went away? |
| Block Tower | Stack exactly N blocks, then press ✓ |
| Feed the Rabbit | Drag carrots into the rabbit's mouth (adding on to what it already ate) |
| Candy Sharing | Tap the jar to deal candies one at a time to each friend |
| Toy Factory | Press the machine to drop toys into boxes on a conveyor belt and send each box on when it holds the right number |
| Treasure Hunt | Solve 5 clues to walk Monkey along the map to the treasure chest |

### For the child

- **Every answer path is forgiving.** A wrong answer gives a gentle sound, "Let's try again!", a wiggle and a visual hint. After two wrong tries the right answer glows. The lightbulb button gives hints at any time.
- **Rewards for effort.** Finishing any activity earns stars (2 the first time, 1 after that). Every 5 finished activities unlock a sticker, every 10 stars give a treasure chest with a toy, star totals unlock outfits for the rabbit, and finishing a world earns a badge. Nothing is ever taken away.
- **Adaptive difficulty.** Each operation has its own level from 1 to 4. After 4 first-try successes the level goes up, and after 2 questions that needed several tries it goes down. When the child struggles, the next question repeats the same numbers with a different picture. The parent's age setting caps how high the level can go.
- **Optional daily play time.** When the time is up, a calm "Time for a rest!" screen appears. The child never sees a countdown.

### Parent Mode

Open it with the "Parents" button on the welcome screen. The gate asks for the answer to a multiplication question like 7 × 8.

- **Overview:** activities completed, play sessions, stars, questions answered, accuracy, minutes played today, the 8-level learning path, favourite games, rewards.
- **Math progress:** for counting, addition, subtraction, multiplication and division: questions solved, extra tries, current adaptive level, and how many question variations exist.
- **History:** each finished activity with its date, attempts and correct answers.
- **Settings:** language, Khmer digits (០១២៣), sound effects, music, voice, volume, difficulty (Little / Growing / Big), daily play time, and a voice-support check with a test button.
- **Learning controls:** turn math modules on or off, unlock all levels or single worlds, reset progress (asks for confirmation).
- **Tips:** recommendations based on what the child has played and how it went.

---

## Audio and voice

All audio goes through one service, [src/services/audio/index.ts](src/services/audio/index.ts):

- **Sound effects** are synthesised with the Web Audio API, so they need no files and always work offline.
- **Background music** is generated in the browser: a gentle, quiet tune that is different in each world. It gets quieter while the voice is speaking.
- **Voice** is tried in this order:
  1. a recorded clip in `public/sounds/voice/<lang>/<key>.mp3`
  2. the device's own speech (Web Speech API)
  3. silence. The game stays fully playable because every instruction is also shown with pictures and in a speech bubble.

Nothing plays until the child first taps the screen. There is a mute button on every child screen. Parents can control sound effects, music, voice and volume separately.

**Both languages ship with natural (neural) voice clips:**
- English: 94 clips, voice "Ava"
- Khmer: 93 clips, voice "Sreymom"

They were made with Microsoft's online neural voices through `edge-tts`. Only the fixed instruction phrases were sent to the service, and the clips are about 1.2 MB per language. Because the clips are bundled with the app, every device speaks the same way, offline too. Speech is slowed to 85–90% for small listeners, and counting has short pauses between numbers.

Microsoft's terms for this service are unclear for published apps. It is fine for family use, but check them before releasing the app publicly, or use the recording route below.

To regenerate after changing texts (needs Python, `pip install edge-tts`, and ffmpeg):
- `npm run voice` regenerates everything.
- `npm run voice:missing` only makes clips that don't exist yet, for example after adding a phrase.

Optional route: a native-speaker recording.
1. Save one MP3 per key as `public/sounds/voice/<lang>/<key>.mp3`. Nested keys use a dash, so `voice.game.feedRabbit` becomes `game-feedRabbit.mp3` and `voice.n3` becomes `n3.mp3`.
2. Run `npm run voice:manifest`, then rebuild.
---

## Languages

- Every piece of text lives in [src/locales/en.json](src/locales/en.json) and [src/locales/km.json](src/locales/km.json). A unit test checks that both files have the same keys and placeholders.
- Khmer uses **Noto Sans Khmer**, self-hosted through `next/font`, so it works offline. Line heights are increased for Khmer script.
- In Khmer, numbers can be shown in Khmer digits (on by default, and parents can switch it off).

---

## Architecture

```
src/
  app/                    Next.js App Router pages (all prerendered as static pages)
    page.tsx              Welcome
    adventure/            Adventure map
    world/[worldId]/      World intro + level selection
    play/[worldId]/[activityId]/  An activity
    games/ + games/[gameId]/      Mini games
    rewards/              Sticker book, badges, dress-up, toys, treasure chests
    parent/               Parent Mode
    manifest.ts           PWA manifest
    sw.js/route.ts        Service worker (generated per build)
  engine/                 Pure TypeScript, unit tested
    question-generator/   Valid (a, b) pairs per operation and level → questions + plausible choices
    answer-validator/     Checks every generated question (no negatives, equal sharing, choices …)
    difficulty-engine/    Adaptive levels + parent presets
    progress-engine/      Stars, stickers, chests, outfits, badges, unlocking
  modules/                One component per activity type (counting, addition, subtraction, multiplication, division, shared)
  games/                  The 10 mini games (each loaded on demand)
  components/
    art/                  SVG illustrations: objects, containers, scenery, world backgrounds, chest, logo
    characters/           Animated SVG animals with moods (idle, blink, jump, dance, laugh, celebrate, eat, walk, think, sleep) and outfits
    games/                GameShell, AnswerButton(s), NumberDisplay, ObjectGroup, ProgressStars, VisualEquation, drag-and-drop
    navigation/           TopBar, WorldCard, GameCard
    rewards/              RewardScreen (RewardAnimation), Badge
    parent/               Parent dashboard sections
    common/               Buttons, SpeechBubble, ParentGate, RestOverlay, LoadingScreen, AppProviders
    screens/              Page-level screens
  services/               audio, storage (swappable adapter), translation
  store/                  Zustand stores: settings + progress (saved to localStorage)
  data/                   Worlds, activities, games, rewards, voice manifest
  locales/                en.json, km.json
  styles/tokens.ts        Design tokens for TypeScript (mirrors the @theme tokens in globals.css)
```

**Design system.** Colours, type, radius, shadows, motion durations and touch sizes are defined once as Tailwind v4 `@theme` tokens in [src/app/globals.css](src/app/globals.css) and mirrored in [src/styles/tokens.ts](src/styles/tokens.ts). Touch targets are at least 56–64 px, and answer buttons are 84–128 px.

**Question engine.** Questions are never pure random numbers. The generator picks only from precomputed valid pairs for each operation and level, for example:
- subtraction never goes below zero
- division always shares equally
- addition at level 1 uses sums of 3 or less

Every question then passes the validator. There are 45 addition pairs (90 question forms with "missing number"), 54 subtraction pairs, and multiplication/division scenes made from groups × pictures × containers. Short challenges avoid repeating a question.

**Drag and drop** is built on Framer Motion pointer events, so it works with touch, mouse and pen. Every draggable object can also be tapped, or activated with Enter, to send it to its target. That helps children who find dragging hard, and keyboard users.

**Accessibility.**
- Reduced-motion preference is respected through `MotionConfig reducedMotion="user"` plus CSS.
- Answer buttons respond to number keys.
- Interactive images have labels.
- The `lang` attribute follows the selected language.

**Storage.** [src/services/storage](src/services/storage/index.ts) wraps localStorage behind a `StorageAdapter` interface, with an in-memory fallback for private browsing. A server-backed adapter can replace it later without touching the game code.

**Offline (PWA).** On first load in production, the service worker caches every page, every JS/CSS/font file those pages use, the icons and the voice clips (about 230 files). After that:
- pages load network-first, falling back to the cache
- hashed static files load cache-first

Each build gets a new cache, and old caches are removed. The app is installable through the web manifest (with maskable icons).

---

## Deployment

### Vercel (recommended)

1. Push the project to a Git repository (GitHub, GitLab or Bitbucket).
2. On vercel.com choose **Add New → Project**, import the repository, and keep the defaults (Framework: Next.js, Build: `npm run build`).
3. Deploy. Vercel serves the site over HTTPS, so installation and offline mode work on phones.

Or from the command line: `npm i -g vercel && vercel --prod`.

### Any Node host

```bash
npm ci
npm run build
npm start            # PORT=8080 npm start to change the port
```

Put it behind HTTPS (for example a reverse proxy), because service workers require a secure origin except on `localhost`.

### Install on a phone

- **Android (Chrome):** open the site → menu ⋮ → *Install app* / *Add to Home screen*.
- **iPhone / iPad (Safari):** Share → *Add to Home Screen*.

Open the app once while online so it can cache itself. After that it works without internet.

---

## Testing and quality checks

- `npm test` runs the unit tests: the generator validated across thousands of random questions at every level, negative-answer and equal-sharing guarantees, at least 50 addition and subtraction variations, at least 30 grouping and sharing challenges, the difficulty rules, reward rules, unlocking, and English/Khmer key parity.
- `npm run test:e2e` is a browser run that:
  - renders 12 screens at phone, tablet and desktop sizes with no horizontal overflow
  - plays all 28 activities and all 10 mini games to the reward screen
  - drags with real touch events and with a mouse
  - checks saved stars, stickers, badges, chests and toys
  - checks the parent gate and every dashboard tab, history, and module switches
  - checks Khmer text, the Khmer font and the `lang` attribute
  - checks that voice clips are served
  - checks the service-worker cache, offline page loads, offline navigation and a full activity played offline
  - fails if there are any console errors

## Privacy

There are no accounts, analytics, ads or third-party requests while playing. Fonts are self-hosted at build time. Progress is saved only in this browser's local storage. Parents can erase it from Parent Mode → Learning controls → Reset progress.
