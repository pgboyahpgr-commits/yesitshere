"use client";

import { useEffect } from "react";
import { Plus } from "lucide-react";
import { Aside } from "./Aside";
import { Rail } from "./Rail";
import { Topbar } from "./Topbar";
import { useComposer } from "@/components/composer/ComposerProvider";
import { useToast } from "@/components/ui/Toast";
import { useApp } from "@/lib/store";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { storageError, clearStorageError } = useApp();
  const { push } = useToast();
  const { openComposer } = useComposer();

  useEffect(() => {
    if (!storageError) return;
    push(storageError, "error");
    clearStorageError();
  }, [storageError, push, clearStorageError]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="shell">
        <Rail />
        <div className="main">
          <Topbar />
          <main id="main" className="content" tabIndex={-1}>
            {children}
          </main>
        </div>
        <Aside />
      </div>
      <button type="button" className="fab" onClick={() => openComposer()} aria-label="Report a lost or found item">
        <Plus size={22} aria-hidden />
      </button>
    </>
  );
}
