import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LogoMark, Wordmark } from "@/components/ui/Logo";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="brand" aria-label="yesitshere home">
          <LogoMark size={34} />
          <span className="brand-text">
            <Wordmark compact />
          </span>
        </Link>
        <nav className="site-nav" aria-label="Site">
          <Link href="/how-it-works">How it works</Link>
          <Link href="/safety">Safety</Link>
          <Link href="/about">About</Link>
        </nav>
        <Link href="/feed" className="btn btn-primary btn-sm site-cta">
          Open the app <ArrowRight size={14} aria-hidden />
        </Link>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-brand">
          <Link href="/" className="brand">
            <LogoMark size={30} />
            <span className="brand-text">
              <Wordmark compact />
            </span>
          </Link>
          <p>
            A neighbourhood lost &amp; found built for people, not for clicks. Demo data, local-first storage, and a
            human making every decision.
          </p>
        </div>
        <div className="site-footer-cols">
          <div>
            <h3>Product</h3>
            <Link href="/feed">The feed</Link>
            <Link href="/matches">Smart matches</Link>
            <Link href="/settings">Bring your own key</Link>
            <Link href="/feed?filter=reunited">Reunions</Link>
          </div>
          <div>
            <h3>Learn</h3>
            <Link href="/how-it-works">How it works</Link>
            <Link href="/safety">Safety guide</Link>
            <Link href="/about">About</Link>
          </div>
          <div>
            <h3>Elsewhere</h3>
            <a href="https://vercel.com" rel="noreferrer noopener" target="_blank">
              Deployed on Vercel
            </a>
            <a href="https://github.com" rel="noreferrer noopener" target="_blank">
              Source
            </a>
          </div>
        </div>
      </div>
      <div className="site-footer-base">
        <span>© {new Date().getFullYear()} yesitshere</span>
        <span>Lost things. Found people.</span>
      </div>
    </footer>
  );
}
