# yesitshere

**Lost things. Found people.**

A neighbourhood lost & found that actually settles the awkward part: who gets the thing back.
It matches reports on **descriptions, photos, timestamps and locations**, verifies ownership with
**private questions**, and runs a **two-agent proof room** that records statements, asks follow-ups
and explains which account the evidence supports — while a human still makes the call.

Built for **PromptWars × NIAT KKH — "The Lost & Found Detective"**.

<p align="center">
  <img src="docs/screenshots/feed.jpg" alt="The yesitshere neighbourhood feed" width="880" />
</p>

<p align="center">
  <img src="docs/screenshots/feed-mobile.jpg" alt="yesitshere on a phone" width="240" />
  <img src="docs/screenshots/feed-dark.jpg" alt="yesitshere in dark mode" width="560" />
</p>

---

## Why this exists

Lost-and-found groups work. They are also chaotic: forty comments, no structure, and a public
argument about whose bag it is. Three things go wrong every time.

1. The public post reveals the one detail that proves ownership.
2. Two people claim the same item and the loudest one wins.
3. The handover happens in a car park at 11pm because nobody set a rule.

**yesitshere splits the post in two.** The public half is for neighbours: what it is, where, when,
and how to help. The private half is for proof: two questions only the owner could answer. Then a
two-agent proof room compares what is on record and tells you what it actually supports.

---

## The problem statement, item by item

| Requirement | How yesitshere does it |
|---|---|
| Match using **images** | A 64-bit perceptual fingerprint (average hash) is computed in the browser for every photo. Pairs whose fingerprints agree get a visible "photo fingerprint 93% similar" reason. No vision API required. |
| Match using **descriptions** | Stop-word-filtered token overlap across title and description, plus a distinctive-word bonus. Every score prints its reasons. |
| Match using **timestamps** | Reports filed closer together score higher; the gap in hours is shown as evidence. |
| Match using **locations** | Exact place match scores highest, same-area partially, with a `Place` reason attached. |
| **Autonomously identify** potential matches | Every open report is compared with every open report of the opposite kind on load, in the feed, on the item page and on `/matches`. No button required to stay current. |
| **Verify ownership through questions** | Finders add two private prompts plus answers. Claimants answer privately. Answers never appear in the public post and never leave the device. |
| **Notify users** | A derived activity inbox (`/activity`) for claims, comments, matches and reunions. Nothing invented, nothing emailed, no dark patterns. |
| **Facilitate recovery through an agentic workflow** | A visible four-step trail — Match agent → Verification agent → Notify agent → Recovery agent — with real state per post, ending in a recorded human decision. |

---

## The proof room — two agents, one human call

<p align="center">
  <img src="docs/screenshots/proof-room.jpg" alt="The two-agent proof room" width="880" />
</p>

When more than one person claims a found item, the finder opens the **proof room**:

1. **Statements are recorded verbatim** — the private answers, plus any follow-up the finder asks
   and types back in. Nothing is paraphrased.
2. **Agent A (Corroborator)** builds the strongest honest case: how many private checks matched,
   whether the claimant volunteered detail, how specific their note is.
3. **Agent B (Skeptic)** hunts for holes: answers that merely repeat the public post, one-word
   replies that could be guessed, missing checks, already-closed claims.
4. **The room concludes** with a confidence percentage, the reasons behind it, the questions still
   unanswered, and an explicit disclaimer. The **"This is the one"** button only appears for the
   person who posted the item, and it is the only thing that can mark it reunited.

No laws. No accusations. Just proofs, questions, and a human decision that is recorded.

> Want to see it without pretending to be two people? Open **`/proof/wallet-cedar`**. The seeded
> wallet has two real claims with different answers, so the whole flow is live on first load.

---

## The rest of the product

- **Feed** with stories, categories, kind filters, sorting, live search (`⌘K`), likes, comments,
  saves, native sharing and per-item pages that are indexable and shareable.
- **Composer** with a photo pipeline (resized in-browser), live privacy scanning, an "answer leaked
  into the public post" guard, category-aware icon suggestions and optional AI wording help.
- **Matches** page with per-pair explanations, the agent engine clearly labelled, and one-click
  jumps to both sides of a pair.
- **Profile** with your reports, claims and reunions, editable identity and a JSON export/import.
- **Settings** with light/dark/system theme, reduced motion, neighbourhood switching, **bring your
  own AI key**, connection testing, backup and demo reset.
- **Safety, How it works, About** — real editorial pages, not lorem ipsum.
- **Fun boundaries**: a 404 that is a missing-item poster, a 500 that owns the mess, and a loading
  state that checks the sofa cushions.

---

## Bring your own key (BYOK) + Google services

The whole product works with **no AI key at all**. AI is an accelerator, never a dependency.

| Mode | What happens |
|---|---|
| No key | Deterministic matcher, deterministic evidence scoring, local wording helpers, privacy scanner. |
| **Server key** (`GEMINI_API_KEY`) | Deployment-level default using **Google Gemini 2.5 Flash** (Google AI Studio). Read from the environment only. |
| **BYOK** (Settings) | Your key, your quota. Gemini, OpenAI, Anthropic, OpenRouter or Groq. Stored in this browser, sent only with your own requests, never logged. |

**Where Gemini is used**

- Re-ranking match pairs the deterministic matcher already found (it can never invent a pair).
- Tidying a draft description.
- Drafting ownership questions.
- Writing the proof-room conclusion from **anonymised** statements and scores.

**Where Gemini is not used**: scoring, ordering, boolean decisions, "who owns this", or anything
that would touch a stored private answer. The server sends no private answers to any model.

---

## Architecture

```
Browser (local-first store, localStorage)
  │  posts · claims · saves · settings · BYOK key
  │
  ├─ /api/matches        deterministic pair ranking  → optional Gemini re-rank
  ├─ /api/claims/score   normalised answer similarity → scores + plain-English note
  ├─ /api/proof/conclude anonymised conclusion text   → optional Gemini write-up
  ├─ /api/ai/assist      polish · questions · safety · summarise · category
  ├─ /api/ai/test        BYOK connectivity probe (never stores the key)
  └─ /api/health         liveness for Cloud Run
```

- **Next.js 16** App Router, React 19, TypeScript strict.
- **Route handlers on the Node runtime** with Zod validation, payload ceilings and a per-IP limiter.
- **No database, no accounts, no cookies** — the demo store is the browser, so there is nothing to
  leak and nothing to sign up for. Swap `lib/store.tsx` for a real API when you need multi-device.
- **Hand-built design system** (no component library): tokens, semantic colour, dark mode, reduced
  motion, focus rings, keyboard traps in dialogs, skip link.
- **Zero image payloads from a CDN**: original SVG illustrations and CSS gradients.

### Code map

```
app/
  (app)/            feed, matches, saved, activity, profile, settings, item, proof room
  api/              matches · claims · proof · ai · health
  styles/           tokens · base · components · shell · pages
components/         feed, composer, proof, shell, ui, marketing
lib/
  matching.ts       explainable pair scoring (description, place, time, photo hash)
  claims.ts         answer similarity and evidence scoring
  proof.ts          the two-agent analysis and verdict
  image-hash.ts     64-bit average-hash photo fingerprint
  safety.ts         privacy scanner + question library
  ai.ts             five-provider bridge with graceful fallback
  store.tsx         local-first state, persistence, theme, migrations
tests/              46 unit tests across matching, claims, proof, data and validation
```

---

## Evidence

Measured on the production build (`next build && next start`), Lighthouse, desktop preset:

| Page | Accessibility | Best practices | SEO |
|---|---|---|---|
| `/feed` | **100** | **100** | **100** |
| `/` | **100** | **100** | **100** |
| `/item/milo-found` | **100** | **100** | **100** |

```
npm test        46 passed (4 files)
npm run build   clean build, 28 routes, 11 item pages pre-rendered
npm run typecheck  no errors
```

Screens at 390 and 1440 px are checked in **both themes** by `npm run qa`
(Playwright over CDP), which fails loudly on horizontal overflow, console errors
or React hydration mismatches.

| More screens | |
|---|---|
| <img src="docs/screenshots/item.jpg" alt="Item detail page" width="420" /> | <img src="docs/screenshots/matches.jpg" alt="Smart matches with explanations" width="420" /> |
| <img src="docs/screenshots/settings.jpg" alt="Settings with bring-your-own-key" width="420" /> | <img src="docs/screenshots/404.jpg" alt="A 404 that is a missing-item poster" width="420" /> |

---

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
```

Optional AI:

```bash
cp .env.example .env.local
# GEMINI_API_KEY=...      server-side default (Google AI Studio)
```

Or open **Settings → AI assistant** and paste your own key. The key stays in your browser.

### Test and verify

```bash
npm test             # unit tests
npm run typecheck    # TypeScript, strict
npm run build        # production build
npm run qa -- "/feed,/proof/wallet-cedar" 1440,390 light
```

---

## Deploy

### Google Cloud Run (submission target)

```bash
gcloud config set project YOUR_PROJECT
./deploy-cloudrun.sh YOUR_PROJECT asia-south1 yesitshere
```

The repo ships a multi-stage `Dockerfile` (standalone Next.js output, non-root user, 1 GiB, health
check) and a `cloudbuild.yaml` for triggers. Set `GEMINI_API_KEY` as a Cloud Run environment
variable — never in the image.

### Vercel

Import the repo, add `GEMINI_API_KEY` (optional) and `NEXT_PUBLIC_SITE_URL`, deploy. `vercel.json`
configures function durations, the Mumbai region and immutable caching for illustrations.

---

## Privacy model

- Public posts never contain private answers; the composer blocks the obvious leaks and the server
  repeats the scan on its own copy.
- Private answers are never sent to a model. The proof-room write-up receives anonymised
  `Claimant A / B` statements and numeric scores only.
- API keys live in `localStorage` and travel in request headers to a single provider call. They are
  never logged, never echoed back, and never persisted server-side.
- No analytics on this deployment unless `VERCEL=1`; no cookies, no fingerprinting, no ads.

## Limitations (deliberately honest)

- The demo store is per-browser. Multi-device sync needs a backend; the store is isolated so that
  swap is a single file.
- Photo matching is a perceptual hash, not object recognition. It catches "same photo, same item",
  not "same model of camera".
- The proof room produces an **evidence summary**, not a legal determination. For documents, pets and
  valuables, the issuer, vet or police still matter.
- Neighbourhood names, members and reunion counts are seeded sample data and labelled as such.

## License

MIT for the code. The illustrations were authored for this project and ship with it.
