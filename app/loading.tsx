export default function Loading() {
  return (
    <div className="boot" role="status" aria-live="polite">
      <div className="boot-mark" aria-hidden>
        📍
      </div>
      <p>Checking the sofa cushions…</p>
      <span className="sr-only">Loading</span>
    </div>
  );
}
