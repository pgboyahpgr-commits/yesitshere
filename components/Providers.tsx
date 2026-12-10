"use client";

import { AppStoreProvider } from "@/lib/store";
import { ToastProvider } from "@/components/ui/Toast";
import { ComposerProvider } from "@/components/composer/ComposerProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AppStoreProvider>
      <ToastProvider>
        <ComposerProvider>{children}</ComposerProvider>
      </ToastProvider>
    </AppStoreProvider>
  );
}
