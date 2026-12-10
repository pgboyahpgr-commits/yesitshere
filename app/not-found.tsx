import Link from "next/link";
import { ArrowRight, Compass, Home, Search, Sparkles } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/marketing/Chrome";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="notfound">
        <div className="notfound-copy">
          <span className="eyebrow">Error 404 · last seen near the footer</span>
          <h1 className="display">
            This page is <em>not here.</em>
          </h1>
          <p className="lead">
            We checked the sofa, the coat pocket, the drawer that eats cables. Nothing. Either the link is older than the
            neighbourhood or someone typed it with their gloves on.
          </p>
          <div className="notfound-actions">
            <Link href="/feed" className="btn btn-primary">
              <Home size={16} aria-hidden /> Back to the feed
            </Link>
            <Link href="/matches" className="btn btn-outline">
              <Sparkles size={16} aria-hidden /> See smart matches
            </Link>
          </div>
          <div className="notfound-tips">
            <h2>Ways to actually find something</h2>
            <ul>
              <li>
                <Search size={14} aria-hidden /> Press <kbd className="kbd">⌘</kbd> <kbd className="kbd">K</kbd> in the app to
                search every post.
              </li>
              <li>
                <Compass size={14} aria-hidden /> Switch neighbourhood in the left rail — the feed follows it.
              </li>
              <li>
                <ArrowRight size={14} aria-hidden /> Post a found report. The matcher will do the boring part.
              </li>
            </ul>
          </div>
        </div>

        <div className="notfound-poster" aria-hidden>
          <div className="poster-tape" />
          <span className="poster-kicker">MISSING</span>
          <span className="poster-emoji">📄</span>
          <h2>One (1) web page</h2>
          <dl>
            <div>
              <dt>Last seen</dt>
              <dd>{`yesitshere.app/somewhere`}</dd>
            </div>
            <div>
              <dt>Distinguishing marks</dt>
              <dd>Probably had a nice heading. Maybe a button.</dd>
            </div>
            <div>
              <dt>Reward</dt>
              <dd>A warm feeling and a working link.</dd>
            </div>
          </dl>
          <p className="poster-foot">
            If found, please return to <span>yesitshere</span>. No questions asked.
          </p>
          <div className="poster-tape bottom" />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
