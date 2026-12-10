import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Bell,
  Bookmark,
  Check,
  CheckCircle2,
  Heart,
  KeyRound,
  Lock,
  MapPin,
  MessageCircle,
  Scale,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/marketing/Chrome";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: `${SITE.name} — ${SITE.tagline}`,
  description: SITE.description,
  alternates: { canonical: "/" },
};

const FEATURES = [
  {
    icon: Heart,
    title: "A feed that feels human",
    body: "Lost and found posts with stories, likes, comments and saves. Kind by design — no counts shouting for attention, no engagement traps.",
  },
  {
    icon: Sparkles,
    title: "Matches that explain themselves",
    body: "Same category is required. Shared wording, a nearby place and close timing raise the score. Every number comes with its reasons.",
  },
  {
    icon: Lock,
    title: "Proof questions, kept private",
    body: "Found something? Add two questions only the owner could answer. Claimants reply privately. Nothing identifying is public.",
  },
  {
    icon: Scale,
    title: "Two agents. One human call.",
    body: "The Corroborator builds the strongest honest case. The Skeptic hunts for guessable answers and copied wording. You still decide.",
  },
  {
    icon: KeyRound,
    title: "Bring your own AI key",
    body: "Gemini, OpenAI, Anthropic, OpenRouter or Groq. Your key stays in your browser and rides along with your own requests only.",
  },
  {
    icon: ShieldCheck,
    title: "Safety, not theatre",
    body: "Public handovers, no finder’s fees, no passwords, no ID numbers. The app nudges you before you overshare.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Post it in thirty seconds",
    body: "Lost or found, a category, a place and a couple of sentences. Add a photo if it helps — it is resized on your device first.",
  },
  {
    step: "02",
    title: "Let the quiet matcher work",
    body: "Open reports are compared across category, wording, place and timing. Pairs appear with their reasons, never with a verdict.",
  },
  {
    step: "03",
    title: "Claim privately, decide together",
    body: "A claimant answers your private questions. Two agents compare what is on record and lay out what is still unverified.",
  },
  {
    step: "04",
    title: "Hand it over in daylight",
    body: "Meet somewhere busy, confirm one live detail, and mark it reunited so the neighbourhood gets its little hit of good news.",
  },
];

const FAQ = [
  {
    q: "Is the AI deciding who owns something?",
    a: "No. Deterministic scoring compares recorded answers and statements, then two agents explain what lines up and what does not. The final call needs a human, and the app says so on every screen.",
  },
  {
    q: "Do I need an API key to use it?",
    a: "Not at all. Matching, private checks, safety scanning and the proof room all run without one. A key only sharpens the wording help and the written conclusion — and you can use your own from Settings.",
  },
  {
    q: "Where is my data stored?",
    a: "In this browser, on this device. Posts, saves, claims and your key never leave it. Export a JSON backup from Settings before clearing your cache.",
  },
  {
    q: "Why “yesitshere”?",
    a: "Because “no, it’s not” is a terrible thing to hear about your dog, your keys or your dad’s watch. It is the answer you want when you ask.",
  },
  {
    q: "Is this a real police-style service?",
    a: "No, and it never pretends to be. It is a neighbourhood tool. For passports, ID documents and anything valuable, contact the issuer and local authorities too.",
  },
];

export default function LandingPage() {
  return (
    <>
      <SiteHeader />
      <main className="landing">
        <section className="hero">
          <div className="hero-copy">
            <span className="hero-pill">
              <span className="live-dot" aria-hidden /> Neighbourhood lost &amp; found · no sign-up
            </span>
            <h1 className="display">
              Lost things.
              <br />
              <em>Found people.</em>
            </h1>
            <p className="hero-lead">
              Post what went missing. Spot what turned up. And when two people both say “it’s mine”, a two-agent proof
              room shows you what the evidence actually supports — before anything changes hands.
            </p>
            <div className="hero-cta">
              <Link href="/feed" className="btn btn-primary btn-lg">
                Open the neighbourhood <ArrowRight size={17} aria-hidden />
              </Link>
              <Link href="/how-it-works" className="btn btn-outline btn-lg">
                How the proof room works
              </Link>
            </div>
            <ul className="hero-trust">
              <li>
                <Check size={13} aria-hidden /> Free for neighbours
              </li>
              <li>
                <Check size={13} aria-hidden /> Your key, your AI
              </li>
              <li>
                <Check size={13} aria-hidden /> No ads, ever
              </li>
            </ul>
          </div>

          <div className="hero-visual">
            <div className="hero-card-back" aria-hidden />
            <div className="hero-card">
              <div className="hero-card-head">
                <span className="avatar palette-mint" aria-hidden>
                  JK
                </span>
                <div className="grow">
                  <b>
                    Jordan Kim <BadgeCheck size={13} aria-hidden />
                  </b>
                  <small>Riverside Park · 58m ago</small>
                </div>
                <span className="badge badge-dot badge-found">Found</span>
              </div>
              <div className="hero-art palette-mint">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="post-art-illustration" src="/illustrations/item-pet.svg" alt="" aria-hidden />
                <span className="art-category">Pets</span>
                <span className="match-flag">
                  <ShieldCheck size={12} aria-hidden /> 92% match
                </span>
              </div>
              <div className="hero-card-body">
                <h2>Small cream corgi found by the footbridge</h2>
                <p>Blue collar, very gentle, safe with me. Two private checks so the right person can prove it.</p>
                <div className="hero-actions">
                  <span>
                    <Heart size={14} aria-hidden /> 46
                  </span>
                  <span>
                    <MessageCircle size={14} aria-hidden /> 2
                  </span>
                  <span>
                    <Bookmark size={14} aria-hidden /> Save
                  </span>
                </div>
              </div>
            </div>

            <div className="hero-agent">
              <span className="hero-agent-icon">
                <Scale size={17} aria-hidden />
              </span>
              <div className="grow">
                <b>Proof room · 2 claims</b>
                <small>Corroborator: 2 of 2 checks consistent · Skeptic: one reply repeated the public post</small>
              </div>
              <span className="hero-agent-score">78%</span>
            </div>

            <div className="hero-toast">
              <CheckCircle2 size={15} aria-hidden />
              <span>
                <b>Reunited</b> · Milo is home
              </span>
            </div>
          </div>
        </section>

        <section className="stat-band" aria-label="Neighbourhood at a glance">
          <div>
            <b>4</b>
            <span>demo neighbourhoods</span>
          </div>
          <div>
            <b>8.3k</b>
            <span>neighbours in the sample</span>
          </div>
          <div>
            <b>186</b>
            <span>reunions recorded</span>
          </div>
          <div>
            <b>0</b>
            <span>private answers made public</span>
          </div>
        </section>

        <section className="bento" aria-labelledby="features-heading">
          <div className="section-intro">
            <span className="eyebrow">Six things, done properly</span>
            <h2 id="features-heading" className="display">
              Built for the awkward part: <em>proving it’s yours.</em>
            </h2>
          </div>

          <div className="bento-grid">
            {FEATURES.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <article key={feature.title} className={`bento-card${index === 3 ? " bento-wide" : ""}`}>
                  <span className="bento-icon">
                    <Icon size={18} aria-hidden />
                  </span>
                  <h3>{feature.title}</h3>
                  <p>{feature.body}</p>
                  {index === 3 ? (
                    <div className="bento-proof" aria-hidden>
                      <div className="mini-agent">
                        <span className="agent-avatar">A</span>
                        <span>
                          <b>Corroborator</b>
                          <small>3 of 3 checks line up</small>
                        </span>
                      </div>
                      <div className="mini-agent warn">
                        <span className="agent-avatar">B</span>
                        <span>
                          <b>Skeptic</b>
                          <small>One answer could be guessed</small>
                        </span>
                      </div>
                      <div className="mini-verdict">
                        <b>Best supported: Claimant A</b>
                        <span>82% evidence fit · you still decide</span>
                      </div>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        </section>

        <section className="steps" aria-labelledby="steps-heading">
          <div className="section-intro">
            <span className="eyebrow">Four steps, no theatre</span>
            <h2 id="steps-heading" className="display">
              From “gone” to <em>“home again.”</em>
            </h2>
          </div>
          <ol className="steps-grid">
            {STEPS.map((step) => (
              <li key={step.step}>
                <span className="step-number">{step.step}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="proof-teaser">
          <div className="proof-teaser-copy">
            <span className="eyebrow">The proof room</span>
            <h2 className="display">
              Two agents argue. <em>You decide.</em>
            </h2>
            <p>
              Claims are not a vote. Every statement is recorded, every answer is compared to what you already know, and
              both agents explain their reasoning in plain English. The room ends with a confidence level, the open
              questions, and a button that only you can press.
            </p>
            <ul className="proof-points">
              <li>
                <CheckCircle2 size={15} aria-hidden /> Statements recorded verbatim, never paraphrased
              </li>
              <li>
                <CheckCircle2 size={15} aria-hidden /> Guessable answers and copied wording are flagged
              </li>
              <li>
                <CheckCircle2 size={15} aria-hidden /> Private answers never leave your device
              </li>
              <li>
                <CheckCircle2 size={15} aria-hidden /> No laws, no accusations — just proofs and questions
              </li>
            </ul>
            <Link href="/proof/wallet-cedar" className="btn btn-primary">
              Peek at a live proof room <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
          <div className="proof-teaser-visual" aria-hidden>
            <div className="verdict-mini">
              <div className="verdict-mini-head">
                <span>
                  <Scale size={15} aria-hidden /> Evidence conclusion
                </span>
                <b>82%</b>
              </div>
              <p>“Taylor’s account is the best supported.”</p>
              <div className="meter">
                <i style={{ width: "82%" }} />
              </div>
              <ul>
                <li>
                  <Check size={12} aria-hidden /> Answered both private checks consistently
                </li>
                <li>
                  <Check size={12} aria-hidden /> Left a detailed note, not a one-liner
                </li>
                <li>
                  <span className="dot-warn" aria-hidden /> One detail could still be guessed
                </li>
              </ul>
              <div className="verdict-mini-foot">
                <span className="btn btn-primary btn-sm" style={{ pointerEvents: "none" }}>
                  This is the one
                </span>
                <small>Only the finder can press it</small>
              </div>
            </div>
            <div className="float-chip chip-ai">
              <Wand2 size={14} aria-hidden /> BYOK write-up
            </div>
            <div className="float-chip chip-lock">
              <Lock size={14} aria-hidden /> Answers stay local
            </div>
          </div>
        </section>

        <section className="faq" aria-labelledby="faq-heading">
          <div className="section-intro">
            <span className="eyebrow">Straight answers</span>
            <h2 id="faq-heading" className="display">
              The questions people <em>actually ask.</em>
            </h2>
          </div>
          <div className="faq-list">
            {FAQ.map((item) => (
              <details key={item.q}>
                <summary>
                  {item.q}
                  <span aria-hidden>+</span>
                </summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="final-cta">
          <div>
            <span className="eyebrow">Ready when your keys are missing</span>
            <h2 className="display">
              Something went missing. <em>Yes, it’s here.</em>
            </h2>
            <p>
              Open the neighbourhood, post it once, and let a small, careful community do the rest. No account, no
              subscription, no dark patterns.
            </p>
          </div>
          <div className="final-cta-actions">
            <Link href="/feed" className="btn btn-primary btn-lg">
              Open the feed <ArrowRight size={17} aria-hidden />
            </Link>
            <Link href="/matches" className="btn btn-outline btn-lg">
              <Sparkles size={16} aria-hidden /> See live matches
            </Link>
            <span className="final-note">
              <Bell size={13} aria-hidden /> Tip: press <kbd className="kbd">⌘</kbd> <kbd className="kbd">K</kbd> anywhere
              to search
            </span>
          </div>
        </section>

        <p className="landing-fineprint">
          <MapPin size={13} aria-hidden /> Demo neighbourhoods, local-first storage. Sample content is illustrative, not
          live. For anything sensitive, contact the issuer and local authorities too.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
