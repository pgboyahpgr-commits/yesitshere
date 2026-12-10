"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Cpu,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Monitor,
  Moon,
  RefreshCw,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  Zap,
} from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { useToast } from "@/components/ui/Toast";
import { fetchAiStatus, testAiKey, type AiProviderStatus } from "@/lib/client-api";
import { AI_PROVIDERS, NEIGHBORHOODS } from "@/lib/seed";
import { useApp } from "@/lib/store";
import { track } from "@/lib/analytics";
import type { AiProvider } from "@/lib/types";

export default function SettingsPage() {
  const { state, updateSettings, reset } = useApp();
  const { push } = useToast();
  const ai = state.settings.ai;

  const [showKey, setShowKey] = useState(false);
  const [keyDraft, setKeyDraft] = useState(ai.apiKey);
  const [modelDraft, setModelDraft] = useState(ai.model);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [serverStatus, setServerStatus] = useState<AiProviderStatus | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void fetchAiStatus().then(setServerStatus);
  }, []);

  const provider = AI_PROVIDERS.find((entry) => entry.id === ai.provider) ?? AI_PROVIDERS[0];

  function saveKey() {
    const cleaned = keyDraft.trim();
    updateSettings({ ai: { ...ai, apiKey: cleaned, model: modelDraft, enabled: cleaned.length > 0 } });
    push(cleaned ? "Key saved in this browser only." : "Key removed.", cleaned ? "ok" : "info");
    track("byok_saved", { provider: ai.provider, enabled: Boolean(cleaned) });
  }

  async function runTest() {
    if (keyDraft.trim().length < 12) {
      push("Paste a key first. It never leaves your browser except to the provider.", "info");
      return;
    }
    setTesting(true);
    setTestResult(null);
    try {
      const result = await testAiKey(ai.provider, modelDraft, keyDraft.trim());
      setTestResult(result);
      track("byok_tested", { provider: ai.provider, ok: result.ok });
    } catch (error) {
      setTestResult({ ok: false, message: error instanceof Error ? error.message : "Could not test that key." });
    } finally {
      setTesting(false);
    }
  }

  function exportData() {
    try {
      const payload = JSON.stringify({ ...state, exportedAt: new Date().toISOString() }, null, 2);
      const blob = new Blob([payload], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `yesitshere-backup-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      push("Backup downloaded.");
    } catch {
      push("Could not export the data.", "error");
    }
  }

  async function importData(file?: File) {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed?.posts)) throw new Error("That file does not look like a yesitshere backup.");
      window.localStorage.setItem("yesitshere.state.v1", JSON.stringify(parsed));
      push("Backup restored. Reloading…");
      window.setTimeout(() => window.location.reload(), 600);
    } catch (error) {
      push(error instanceof Error ? error.message : "Could not import that file.", "error");
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">Yours to tune</span>
          <h1 className="display">
            Settings that <em>stay yours.</em>
          </h1>
          <p>Theme, neighbourhood, your own AI key and your data. Nothing is sent anywhere unless you ask.</p>
        </div>
      </div>

      <div className="settings-grid">
        <section className="settings-card">
          <div className="settings-head">
            <span className="settings-icon">
              <Monitor size={17} aria-hidden />
            </span>
            <div>
              <h2>Appearance</h2>
              <p>Follows your system by default, and changes live when your device does.</p>
            </div>
          </div>
          <div className="settings-row">
            <span className="settings-label">Theme</span>
            <div className="segmented" role="group" aria-label="Theme">
              <button
                type="button"
                aria-pressed={state.settings.theme === "system"}
                onClick={() => updateSettings({ theme: "system" })}
              >
                <Monitor size={14} aria-hidden /> System
              </button>
              <button
                type="button"
                aria-pressed={state.settings.theme === "light"}
                onClick={() => updateSettings({ theme: "light" })}
              >
                <Sun size={14} aria-hidden /> Light
              </button>
              <button
                type="button"
                aria-pressed={state.settings.theme === "dark"}
                onClick={() => updateSettings({ theme: "dark" })}
              >
                <Moon size={14} aria-hidden /> Dark
              </button>
            </div>
          </div>
          <div className="settings-row">
            <span className="settings-label">
              Reduce motion
              <small>Calm transitions and no auto-playing movement.</small>
            </span>
            <label className="switch">
              <input
                type="checkbox"
                checked={state.settings.reduceMotion}
                onChange={(event) => updateSettings({ reduceMotion: event.target.checked })}
              />
              <span className="switch-track" aria-hidden />
              <span className="sr-only">Reduce motion</span>
            </label>
          </div>
        </section>

        <section className="settings-card">
          <div className="settings-head">
            <span className="settings-icon">
              <Zap size={17} aria-hidden />
            </span>
            <div>
              <h2>Your neighbourhood</h2>
              <p>Matches, the feed and stats follow this area.</p>
            </div>
          </div>
          <div className="area-grid">
            {NEIGHBORHOODS.map((area) => (
              <button
                key={area.id}
                type="button"
                className={`area-chip${state.settings.neighborhood === area.name ? " is-active" : ""}`}
                onClick={() => updateSettings({ neighborhood: area.name })}
                aria-pressed={state.settings.neighborhood === area.name}
              >
                <b>{area.name}</b>
                <small>
                  {area.members.toLocaleString()} neighbours
                </small>
              </button>
            ))}
          </div>
        </section>

        <section className="settings-card settings-ai">
          <div className="settings-head">
            <span className="settings-icon">
              <Sparkles size={17} aria-hidden />
            </span>
            <div>
              <h2>AI assistant · bring your own key</h2>
              <p>
                Match re-ranking, wording help and the proof-room write-up. The app works without it — your key just makes
                it sharper.
              </p>
            </div>
            <span className={`badge ${ai.enabled && ai.apiKey ? "badge-found" : serverStatus?.configured ? "badge-reunited" : "badge-neutral"}`}>
              {ai.enabled && ai.apiKey ? "Your key" : serverStatus?.configured ? "Built-in key" : "Off"}
            </span>
          </div>

          <div className={`settings-server${serverStatus?.configured ? " is-on" : ""}`}>
            <Cpu size={15} aria-hidden />
            {serverStatus === null ? (
              <span>Checking this deployment…</span>
            ) : serverStatus.configured ? (
              <span>
                This deployment ships with a <b>{serverStatus.provider}</b> key ({serverStatus.model}). You can still use
                your own below — yours always wins.
              </span>
            ) : (
              <span>
                No built-in key on this deployment. Everything still works: matching, scoring and safety checks run locally.
              </span>
            )}
          </div>

          <div className="settings-row">
            <span className="settings-label">
              Use my key
              <small>Stored in this browser. Sent only with your own requests.</small>
            </span>
            <label className="switch">
              <input
                type="checkbox"
                checked={ai.enabled}
                onChange={(event) => updateSettings({ ai: { ...ai, enabled: event.target.checked } })}
              />
              <span className="switch-track" aria-hidden />
              <span className="sr-only">Use my AI key</span>
            </label>
          </div>

          <div className="form-row">
            <label className="field">
              <span>Provider</span>
              <select
                className="select"
                value={ai.provider}
                onChange={(event) => {
                  const id = event.target.value as Exclude<AiProvider, "none">;
                  const next = AI_PROVIDERS.find((entry) => entry.id === id);
                  const model = next?.models[0] ?? "";
                  setModelDraft(model);
                  updateSettings({ ai: { ...ai, provider: id, model } });
                }}
              >
                {AI_PROVIDERS.map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>
                Model <small>{provider.hint}</small>
              </span>
              <input
                className="input"
                list="model-options"
                value={modelDraft}
                onChange={(event) => setModelDraft(event.target.value)}
                onBlur={() => updateSettings({ ai: { ...ai, model: modelDraft || provider.models[0] } })}
                maxLength={80}
              />
              <datalist id="model-options">
                {provider.models.map((model) => (
                  <option key={model} value={model} />
                ))}
              </datalist>
            </label>
          </div>

          <label className="field">
            <span>
              API key <small>never logged, never stored on the server</small>
            </span>
            <div className="input-icon">
              <KeyRound aria-hidden />
              <input
                className="input"
                type={showKey ? "text" : "password"}
                value={keyDraft}
                onChange={(event) => setKeyDraft(event.target.value)}
                placeholder={ai.provider === "gemini" ? "AIza…" : "sk-…"}
                autoComplete="off"
                spellCheck={false}
                style={{ paddingRight: 44 }}
              />
              <button
                type="button"
                className="icon-btn"
                style={{ position: "absolute", right: 4 }}
                onClick={() => setShowKey((value) => !value)}
                aria-label={showKey ? "Hide key" : "Show key"}
              >
                {showKey ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}
              </button>
            </div>
          </label>

          <div className="row" style={{ flexWrap: "wrap" }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={saveKey}>
              <Check size={15} aria-hidden /> Save key
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={runTest} disabled={testing}>
              {testing ? <Loader2 className="spin" size={15} aria-hidden /> : <RefreshCw size={15} aria-hidden />}
              {testing ? "Testing…" : "Test connection"}
            </button>
            {ai.apiKey ? (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setKeyDraft("");
                  updateSettings({ ai: { ...ai, apiKey: "", enabled: false } });
                  setTestResult(null);
                  push("Key removed from this browser.", "info");
                }}
              >
                <Trash2 size={14} aria-hidden /> Remove
              </button>
            ) : null}
          </div>

          {testResult ? (
            <div className={`notice ${testResult.ok ? "" : "notice-lost"}`} style={{ marginTop: 10 }}>
              {testResult.ok ? <CheckCircle2 size={16} aria-hidden /> : <AlertTriangle size={16} aria-hidden />}
              <span>{testResult.ok ? `Connected to ${testResult.message}.` : testResult.message}</span>
            </div>
          ) : null}

          <p className="hint" style={{ marginTop: 10 }}>
            Bring-your-own-key means the app never pays for your usage and never sees your key beyond the single request it
            is attached to. Server keys (if present) are read from environment variables only.
          </p>
        </section>

        <section className="settings-card">
          <div className="settings-head">
            <span className="settings-icon">
              <Download size={17} aria-hidden />
            </span>
            <div>
              <h2>Your data</h2>
              <p>Everything lives in this browser. Export before you clear it.</p>
            </div>
          </div>
          <div className="row" style={{ flexWrap: "wrap" }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={exportData}>
              <Download size={15} aria-hidden /> Export backup
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fileRef.current?.click()}>
              <Upload size={15} aria-hidden /> Import backup
            </button>
            <button type="button" className="btn btn-danger btn-sm" onClick={() => setResetOpen(true)}>
              <RefreshCw size={15} aria-hidden /> Reset demo
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              className="sr-only"
              onChange={(event) => importData(event.target.files?.[0])}
              tabIndex={-1}
            />
          </div>
          <p className="hint" style={{ marginTop: 10 }}>
            {state.posts.length} posts · {state.savedIds.length} saved · {state.profile.name} (@{state.profile.handle}).
            Resetting restores the seeded neighbourhood and clears your key.
          </p>
        </section>
      </div>

      <p className="settings-note">
        <Link href="/safety">Safety guide</Link> · <Link href="/how-it-works">How matching works</Link> ·{" "}
        <Link href="/about">About yesitshere</Link>
      </p>

      <Sheet
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset the demo?"
        description="Your posts, claims, saves and AI key will be cleared. There is no undo."
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setResetOpen(false)}>
              Keep my data
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                reset();
                setKeyDraft("");
                setResetOpen(false);
                push("Demo reset. Fresh neighbourhood, clean slate.", "info");
              }}
            >
              <Trash2 size={15} aria-hidden /> Reset everything
            </button>
          </>
        }
      >
        <div className="notice notice-warn">
          <AlertTriangle aria-hidden />
          <span>Export a backup first if you want to keep the posts you made.</span>
        </div>
      </Sheet>
    </>
  );
}
