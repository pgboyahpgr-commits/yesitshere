# yesitshere

**Lost things. Found people.**

yesitshere is a neighbourhood lost and found app. Neighbours post what went missing or what turned up. The app suggests possible matches and gives the finder a private way to check who really owns the item.

Live demo: **https://yesitshere.vercel.app**

## What it does

- **Feed** — lost and found reports with stories, likes, comments, saves and filters.
- **Smart matches** — compares category, wording, place and timing. Every score shows its reasons. It never says an item is confirmed.
- **Private proof questions** — a finder of a found item adds two questions only the owner can answer. Claimants answer privately. Answers never appear in the public post.
- **Proof room** — two agents review the claims. One builds the strongest honest case. One looks for guessable answers and gaps. The finder sees the evidence and decides.
- **Reunited stories** — mark an item as returned and close the loop.
- **Safety nudges** — the composer warns about phone numbers, ID numbers and addresses before you post.

Reports and settings stay in this browser on this device. There is no account and no shared database. AI is optional.

## Run it locally

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Other scripts:

```bash
npm run build      # production build
npm start          # run the production build
npm run typecheck  # TypeScript check
```

## Optional AI key

The app works fully without AI. Without a key, matching and the proof room use a local, deterministic matcher. The screens say this.

To make the wording help and the proof write-up smarter, add a key in one of two ways.

**1. In the app (easiest)**

1. Open **Settings**.
2. Choose a provider: Google Gemini, OpenAI, Anthropic, OpenRouter or Groq.
3. Pick a model and paste your key.
4. Select **Save key**. Then select **Test connection** to check it.

The key stays in this browser. It is sent only to the provider you chose, as a request header. It is not stored on the server.

**2. As a server environment variable**

Put one of these in an `.env.local` file or in your Vercel project settings. Never commit the file.

```bash
GEMINI_API_KEY=...        # or GOOGLE_API_KEY
OPENAI_API_KEY=...
ANTHROPIC_API_KEY=...
OPENROUTER_API_KEY=...
GROQ_API_KEY=...
```

Optional model override: `GEMINI_MODEL` or `AI_MODEL`.
Optional site URL for metadata and sitemap: `NEXT_PUBLIC_SITE_URL`.

The server key is never sent to the browser. A visitor's own key takes priority over the server key.

## Stack

Next.js 16 (App Router), React 19, TypeScript, Zod, Lucide icons, Vitest, Vercel.

## Safety notes

- The app is not a police service or an emergency service. For passports, ID documents or anything valuable, also contact the issuer and the local authorities.
- Meet in a busy, public place. Confirm one live detail before you hand an item over.
- Never pay a finder's fee and never share a password or a one-time code.
