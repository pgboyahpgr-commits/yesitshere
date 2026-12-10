"use client";

import { track as vercelTrack } from "@vercel/analytics";

/**
 * Product analytics that never blocks the UI and never contains personal data.
 * Vercel Analytics only records in the deployed environment; locally it is a no-op.
 */
export function track(event: string, properties?: Record<string, string | number | boolean>) {
  try {
    vercelTrack(event, properties);
  } catch {
    /* analytics must never break a flow */
  }
}
