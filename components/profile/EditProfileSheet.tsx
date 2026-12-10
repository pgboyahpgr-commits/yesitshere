"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Sheet } from "@/components/ui/Sheet";
import { useToast } from "@/components/ui/Toast";
import { PALETTES } from "@/lib/emoji";
import { useApp } from "@/lib/store";
import { track } from "@/lib/analytics";
import type { Palette } from "@/lib/types";

export function EditProfileSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, updateProfile } = useApp();
  const { push } = useToast();
  const profile = state.profile;

  const [name, setName] = useState(profile.name);
  const [handle, setHandle] = useState(profile.handle);
  const [bio, setBio] = useState(profile.bio);
  const [palette, setPalette] = useState<Palette>(profile.palette);
  const [error, setError] = useState("");

  function save(event: React.FormEvent) {
    event.preventDefault();
    const clean = handle.trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
    if (name.trim().length < 2) {
      setError("A name of at least two characters, please.");
      return;
    }
    if (clean.length < 2) {
      setError("Handles need at least two letters or numbers.");
      return;
    }
    updateProfile({ name: name.trim(), handle: clean, bio: bio.trim().slice(0, 160), palette });
    track("profile_updated");
    push("Profile updated.");
    onClose();
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Edit your profile"
      description="Neighbours see this name next to your posts."
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="profile-form" className="btn btn-primary">
            Save profile
          </button>
        </>
      }
    >
      <form id="profile-form" onSubmit={save} className="stack" style={{ gap: 14 }}>
        <div className="row" style={{ gap: 14 }}>
          <Avatar
            author={{ name: name || "You", initials: (name || "you").slice(0, 2).toUpperCase(), palette }}
            size="lg"
          />
          <div className="grow">
            <span className="field-label">Avatar colour</span>
            <div className="palette-row">
              {PALETTES.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`palette-dot palette-${option}`}
                  aria-pressed={palette === option}
                  aria-label={`Use ${option} avatar`}
                  onClick={() => setPalette(option)}
                />
              ))}
            </div>
          </div>
        </div>
        <label className="field">
          <span>Display name</span>
          <input className="input" value={name} onChange={(event) => setName(event.target.value)} maxLength={50} required />
        </label>
        <label className="field">
          <span>Handle</span>
          <div className="input-icon">
            <span style={{ position: "absolute", left: 13, color: "var(--muted)" }}>@</span>
            <input
              className="input"
              style={{ paddingLeft: 28 }}
              value={handle}
              onChange={(event) => setHandle(event.target.value)}
              maxLength={24}
              required
            />
          </div>
        </label>
        <label className="field">
          <span>
            Bio <span className="char-count">{bio.length}/160</span>
          </span>
          <textarea className="textarea" rows={3} value={bio} onChange={(event) => setBio(event.target.value)} maxLength={160} />
        </label>
        {error ? <p className="error-text">{error}</p> : null}
      </form>
    </Sheet>
  );
}
