import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle2, MapPin, MessageCircle, ShieldCheck, Trash2 } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/marketing/Chrome";

export const metadata: Metadata = {
  title: "Safety guide — handovers, privacy and the awkward bits",
  description:
    "Practical safety rules for returning lost items: what never to post publicly, how to arrange a handover, and what to do about documents, pets and money.",
  alternates: { canonical: "/safety" },
};

export default function SafetyPage() {
  return (
    <>
      <SiteHeader />
      <main className="page-doc">
        <span className="eyebrow">Read this once, thank yourself later</span>
        <h1 className="display">
          Safe returns, <em>no drama.</em>
        </h1>
        <p className="lead">
          Most handovers are two kind people meeting outside a café. A few are not. These rules keep the good ones easy and
          the odd ones boring.
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="doc-art" src="/illustrations/safe-handover.svg" alt="" aria-hidden />

        <section className="doc-section">
          <h2>Never put these in a public post</h2>
          <ul className="doc-list">
            <li>
              <AlertTriangle size={15} aria-hidden /> Full ID numbers, passport numbers or card numbers. Ever.
            </li>
            <li>
              <Trash2 size={15} aria-hidden /> Passwords, PINs or the answers to your own private checks.
            </li>
            <li>
              <MapPin size={15} aria-hidden /> Your exact door number or a live location. Use a landmark.
            </li>
            <li>
              <MessageCircle size={15} aria-hidden /> Your phone number or email. Keep contact inside the app.
            </li>
          </ul>
          <p style={{ marginTop: 12 }}>
            The composer scans for most of these as you type and tells you what to change. It is a nudge, not a guarantee —
            read your post once before publishing.
          </p>
        </section>

        <section className="doc-section">
          <h2>Handing something over</h2>
          <div className="doc-grid">
            <div className="doc-card">
              <b>Meet in daylight, in public</b>
              <p>A café counter, a library desk, a busy shop entrance. Never a car park or someone's flat.</p>
            </div>
            <div className="doc-card">
              <b>Bring a friend if you can</b>
              <p>Two people is a boring handover, which is exactly the goal.</p>
            </div>
            <div className="doc-card">
              <b>Verify one live detail</b>
              <p>Ask a question that is not written anywhere public, and listen for a natural answer.</p>
            </div>
            <div className="doc-card">
              <b>No fee, no “release” payment</b>
              <p>Anyone asking for money to hand an item back is a red flag. Report them.</p>
            </div>
          </div>
        </section>

        <section className="doc-section">
          <h2>Special cases</h2>
          <p>
            <b>Documents and ID:</b> hand them to the issuing office or the police, and mark the post reunited so nobody
            keeps chasing it.
          </p>
          <p>
            <b>Pets:</b> ask for a photo from before the pet went missing, and meet at a vet if either of you is unsure. Never
            hand an animal to someone who cannot describe it.
          </p>
          <p>
            <b>Phones and laptops:</b> do not ask for the passcode. Ask the owner to unlock it in front of you instead.
          </p>
          <p>
            <b>Anything valuable:</b> the police lost-property desk is the right first stop. This app can help you find the
            person; it cannot prove title.
          </p>
        </section>

        <section className="doc-section">
          <h2>If something feels wrong</h2>
          <p>
            Stop the conversation. You are never obliged to hand something over because a score said so, and you are never
            obliged to keep chasing a claim. Close it, keep the item safe, and if there is a threat or a crime, contact the
            police.
          </p>
          <div className="doc-card" style={{ marginTop: 12 }}>
            <b>
              <ShieldCheck size={15} aria-hidden /> What this app is not
            </b>
            <p>
              Not a court, not a verification service, not an emergency line. It is a noticeboard with unusually good
              manners.
            </p>
          </div>
        </section>

        <div className="doc-cta">
          <Link href="/feed" className="btn btn-primary">
            Back to the feed <ArrowRight size={16} aria-hidden />
          </Link>
          <Link href="/how-it-works" className="btn btn-outline">
            <CheckCircle2 size={16} aria-hidden /> How matching works
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
