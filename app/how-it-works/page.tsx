import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Scale, Sparkles, ShieldCheck, Wand2 } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/marketing/Chrome";

export const metadata: Metadata = {
  title: "How it works — matching, private checks and the proof room",
  description:
    "How yesitshere matches lost and found reports, how private ownership questions work, and exactly what the two proof-room agents do — and what they never do.",
  alternates: { canonical: "/how-it-works" },
};

export default function HowItWorksPage() {
  return (
    <>
      <SiteHeader />
      <main className="page-doc">
        <span className="eyebrow">No black boxes</span>
        <h1 className="display">
          How a thing gets <em>home.</em>
        </h1>
        <p className="lead">
          Three systems do the work: a matcher that explains its scores, private questions that only the finder sees, and
          a proof room where two agents argue about the evidence so you do not have to hold it all in your head.
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="doc-art" src="/illustrations/smart-match.svg" alt="" aria-hidden />

        <section className="doc-section">
          <h2>1. The matcher is deliberately boring</h2>
          <p>
            Every open report is compared with every open report of the opposite kind. The category must match — a wallet is
            never paired with a dog, however poetic the description. After that, four signals raise the score:
          </p>
          <div className="doc-grid">
            <div className="doc-card">
              <b>Shared wording</b>
              <p>Distinctive words in the title and description, after stop-words and filler are removed.</p>
            </div>
            <div className="doc-card">
              <b>Place</b>
              <p>A matching location scores highest. A nearby one — same park, same market — scores partially.</p>
            </div>
            <div className="doc-card">
              <b>Timing</b>
              <p>Reports filed close together are more likely to describe the same event than ones a week apart.</p>
            </div>
            <div className="doc-card">
              <b>Category</b>
              <p>The one hard gate. It keeps the list short enough to actually use.</p>
            </div>
          </div>
          <p style={{ marginTop: 14 }}>
            Scores top out below certainty on purpose. A pair at 88% is a prompt to look closer, not an answer.
          </p>
        </section>

        <section className="doc-section">
          <h2>2. Private questions, public post</h2>
          <p>
            When you post something you found, you add two questions only the owner could answer — the engraving, the
            sticker, the odd repair. The questions are shown to a claimant. Your stored answers never appear in the public
            post and never leave your device.
          </p>
          <ul className="doc-list">
            <li>
              <ShieldCheck size={15} aria-hidden /> Claimants answer privately; their answers are sent to you, not published.
            </li>
            <li>
              <ShieldCheck size={15} aria-hidden /> The composer warns you if an answer has leaked into the public description.
            </li>
            <li>
              <ShieldCheck size={15} aria-hidden /> Every answer is compared word-for-word with normalisation for spelling,
              plurals and number words.
            </li>
          </ul>
        </section>

        <section className="doc-section">
          <h2>3. The proof room</h2>
          <p>
            A claim is not a vote. The room records everything a claimant says, lets you add follow-up replies verbatim,
            then runs two deterministic passes over that record.
          </p>
          <div className="doc-grid">
            <div className="doc-card">
              <b>Agent A · Corroborator</b>
              <p>
                Builds the strongest honest case: how many private checks matched, whether detail was added voluntarily,
                whether the note reads like a real person describing their own thing.
              </p>
            </div>
            <div className="doc-card">
              <b>Agent B · Skeptic</b>
              <p>
                Hunts for holes: answers that repeat the public post, one-word replies that could be guessed, missing
                checks, and claims that were already closed.
              </p>
            </div>
          </div>
          <p style={{ marginTop: 14 }}>
            The output is a confidence percentage, the reasons behind it, and the questions still unanswered. The
            “arrange handover” button only appears for the human who posted the item.
          </p>
        </section>

        <section className="doc-section">
          <h2>4. Where AI fits — and where it does not</h2>
          <p>
            With a key configured, AI does three small jobs: re-ranking pairs the matcher already found, tidying your
            wording, and writing the proof-room conclusion in plain English. It never adds a match, never changes a score,
            and never sees your stored private answers.
          </p>
          <ul className="doc-list">
            <li>
              <Sparkles size={15} aria-hidden /> Bring your own key: Gemini, OpenAI, Anthropic, OpenRouter or Groq.
            </li>
            <li>
              <Wand2 size={15} aria-hidden /> The key lives in your browser and is attached to your own requests only.
            </li>
            <li>
              <Scale size={15} aria-hidden /> Without a key everything still works — the deterministic path is the default.
            </li>
          </ul>
        </section>

        <div className="doc-cta">
          <Link href="/feed" className="btn btn-primary">
            Open the neighbourhood <ArrowRight size={16} aria-hidden />
          </Link>
          <Link href="/safety" className="btn btn-outline">
            <CheckCircle2 size={16} aria-hidden /> Read the safety guide
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
