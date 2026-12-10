"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { ComposerSheet, type ComposerPrefill } from "./ComposerSheet";

interface ComposerApi {
  openComposer: (prefill?: ComposerPrefill) => void;
}

const ComposerContext = createContext<ComposerApi | null>(null);

export function ComposerProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<{ prefill: ComposerPrefill; key: number } | null>(null);
  const [counter, setCounter] = useState(0);

  const openComposer = useCallback((prefill: ComposerPrefill = {}) => {
    setCounter((value) => value + 1);
    setSession({ prefill, key: Date.now() });
  }, []);

  return (
    <ComposerContext.Provider value={{ openComposer }}>
      {children}
      {session ? (
        <ComposerSheet key={session.key} initial={session.prefill} onClose={() => setSession(null)} />
      ) : null}
    </ComposerContext.Provider>
  );
}

export function useComposer(): ComposerApi {
  const context = useContext(ComposerContext);
  if (!context) throw new Error("useComposer must be used inside ComposerProvider");
  return context;
}
