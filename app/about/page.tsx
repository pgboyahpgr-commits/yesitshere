import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Cpu, Heart, Lock, Scale, Sparkles } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/marketing/Chrome";

export const metadata: Metadata = {
  title: "About — a neighbourhood noticeboard with better manners",
  description:
    "Why yesitshere exists, what is real versus demo, the open stack it runs on, and the promises it makes about your data.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main className="page-doc">
        <span className="eyebrow">Built in a weekend, aimed at a decade</span>
        <h1 className="display">
          A noticeboard with <em>better manners.</em>
        </h1>
        <p className="lead">
          Lost-and-found groups work. They are also chaotic: forty comments, no structure, and a public argument about
          whose bag it is. yesitshere keeps the neighbourly part and quietly fixes the rest.
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="doc-art" src="/illustrations/community-neighbors.svg" alt="" aria-hidden />

        <section className="doc-section">
          <h2>The idea</h2>
          <p>
            Three things go wrong in a lost-and-found post. The item description gives away the very detail that proves
            ownership. Two people claim the same thing and the loudest one wins. And the eventual handover happens in a car
            park at 11pm because nobody set a rule.
          </p>
          <p>
            So we split the post in two. The public half is for neighbours: what it is, where, when, and how to help. The
            private half is for proof: two questions only the owner could answer. Then, when it matters, a two-agent proof
            room compares what is on record and tells you what it actually supports.
          </p>
        </section>

        <section className="doc-section">
          <h2>What is real, what is demo</h2>
          <div className="doc-grid">
            <div className="doc-card">
              <b>Real</b>
              <p>
                Matching, scoring, privacy scanning, the proof room, posts, claims, comments, saves, themes, exports and the
                AI bridge all genuinely run.
              </p>
            </div>
            <div className="doc-card">
              <b>Demo</b>
              <p>
                The four neighbourhoods, the seeded posts and the reunion counts are sample content. There is no central
                account server in this build.
              </p>
            </div>
            <div className="doc-card">
              <b>Yours</b>
              <p>
                Posts and keys live in your browser's local storage. Export a JSON backup from Settings if you care about
                them.
              </p>
            </div>
          </div>
        </section>

        <section className="doc-section">
          <h2>The stack</h2>
          <ul className="doc-list">
            <li>
              <Cpu size={15} aria-hidden /> Next.js App Router with React 19, TypeScript in strict mode, and route handlers
              on Vercel.
            </li>
            <li>
              <Lock size={15} aria-hidden /> Zod validation and a per-IP rate limit on every AI endpoint; keys never logged.
            </li>
            <li>
              <Sparkles size={15} aria-hidden /> Bring-your-own-key AI across five providers, with a deterministic fallback
              for everything.
            </li>
            <li>
              <Scale size={15} aria-hidden /> Unit tests for the matcher, the evidence scorer and the privacy scanner.
            </li>
            <li>
              <Heart size={15} aria-hidden /> A hand-built design system: no component library, no tracking pixels, no ads.
            </li>
          </ul>
        </section>

        <section className="doc-section">
          <h2>Our promises</h2>
          <p>
            No public proof answers. No selling data. No “AI decided” without a reason you can read. No dark patterns on the
            buttons. And if the app ever cannot help, it says so instead of inventing something.
          </p>
        </section>

        <div className="doc-cta">
          <Link href="/feed" className="btn btn-primary">
            Try the feed <ArrowRight size={16} aria-hidden />
          </Link>
          <Link href="/settings" className="btn btn-outline">
            Bring your own key
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
