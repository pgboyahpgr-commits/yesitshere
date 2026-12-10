# Demo script — 90 seconds

Target: **PromptWars × NIAT KKH — "The Lost & Found Detective"**.

## Before you start

1. Open the app in a logged-out window (no account needed).
2. Stay on the seeded data — the wallet already has two real claims.
3. Have `/proof/wallet-cedar` ready in a second tab.

## The story

**0:00 — The feed**

> "Neighbours post lost and found reports. This is a real feed: stories, categories, likes,
> comments, saves. Every item is illustrated, and the same report has a public page you can share."

Point at the match flag on the corgi card:

> "The matcher compares descriptions, places, timestamps and photo fingerprints. It says why —
> shared details, nearby location, reported 2h apart — and it never claims certainty."

**0:20 — Post something**

Click **Report an item**, choose *I found something*, type a title, then point at the privacy scan:

> "The composer checks the public text as you type. If I paste a phone number or my private answer
> leaks into the description, it stops me before publishing."

Show the two private checks section.

> "Found items need two questions only the owner could answer. These answers never appear in the
> public post."

**0:40 — The claim**

Open the corgi post as a neighbour, hit **That's mine**, answer privately.

> "The claimant answers privately. The finder — and only the finder — sees it."

**0:55 — The proof room** (switch to `/proof/wallet-cedar`)

> "Two claimants. Two different answers. Instead of guessing, the finder opens the proof room."

Point at the agentic workflow trail, then click **Run the evidence review**.

> "Agent A builds the strongest honest case. Agent B hunts for holes — answers that just repeat the
> public post, one-word replies that could be guessed. The room lands on a confidence level, the
> reasons, and what is still unverified."

Point at the disclaimer and the button.

> "It never awards anything. It says 'this is the best supported' and the human presses the button.
> No laws, just proofs and questions."

**1:20 — The close**

> "Reunited. The item closes, the other claim is closed out, and the neighbourhood sees it in
> 'Just reunited'. That's the agentic loop: match, verify, notify, recover."

## If someone asks about AI

- It runs with **zero keys**: matching, scoring, privacy scanning and the proof room are deterministic.
- With a key (server `GEMINI_API_KEY` or **bring your own** in Settings) Gemini re-ranks pairs it was
  already given, tidies wording, drafts questions, and writes the proof-room conclusion from
  anonymised statements and scores.
- Stored private answers are **never** sent to a model. Say it plainly.

## If something fails

- Reset from **Settings → Reset demo** (restores the seeded neighbourhood).
- `/api/health` returns `{ ok: true }` for a live check.
- No network? Everything except AI still works; the app labels the local engine honestly.
