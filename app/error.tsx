"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Home, RefreshCw, TriangleAlert } from "lucide-react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Keep the error visible in the console for debugging; never send it anywhere.
    console.error("yesitshere error:", error.message);
  }, [error]);

  return (
    <main className="notfound">
      <div className="notfound-copy">
        <span className="eyebrow">Error 500 · the app tripped</span>
        <h1 className="display">
          Something <em>fell over.</em>
        </h1>
        <p className="lead">
          Not your fault. A page hit an unexpected edge and politely gave up. Your posts are still on this device — nothing
          was lost by this, ironically.
        </p>
        <div className="notfound-actions">
          <button type="button" className="btn btn-primary" onClick={reset}>
            <RefreshCw size={16} aria-hidden /> Try that again
          </button>
          <Link href="/feed" className="btn btn-outline">
            <Home size={16} aria-hidden /> Back to the feed
          </Link>
        </div>
        {error.digest ? (
          <p className="tiny muted" style={{ marginTop: 16 }}>
            Reference: <code>{error.digest}</code>
          </p>
        ) : (
          <p className="tiny muted" style={{ marginTop: 16 }}>
            <TriangleAlert size={12} aria-hidden /> If it keeps happening, reset the demo from Settings.
          </p>
        )}
      </div>
      <div className="notfound-poster" aria-hidden>
        <div className="poster-tape" />
        <span className="poster-kicker">INC511DENT</span>
        <span className="poster-emoji">🛠️</span>
        <h2>A component, mid-sulk</h2>
        <dl>
          <div>
            <dt>Symptom</dt>
            <dd>One section refused to render.</dd>
          </div>
          <div>
            <dt>Treatment</dt>
            <dd>Try again. It usually behaves the second time.</dd>
          </div>
          <div>
            <dt>Your data</dt>
            <dd>Safe in this browser. Untouched.</dd>
          </div>
        </dl>
        <p className="poster-foot">
          We are <span>on it</span>. Probably.
        </p>
        <div className="poster-tape bottom" />
      </div>
    </main>
  );
}
