"use client";

import { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Camera,
  Check,
  Eye,
  ImagePlus,
  Loader2,
  Lock,
  MapPin,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { useToast } from "@/components/ui/Toast";
import { fileToImage, requestAssist } from "@/lib/client-api";
import { computeImageHash } from "@/lib/image-hash";
import { CATEGORY_EMOJI, categorySlug, paletteForCategory } from "@/lib/emoji";
import { scanText } from "@/lib/safety";
import { useApp } from "@/lib/store";
import { CATEGORIES, type Category, type ItemKind, type PrivateClue } from "@/lib/types";
import { toLocalInput } from "@/lib/format";
import { track } from "@/lib/analytics";

export interface ComposerPrefill {
  kind?: ItemKind;
  title?: string;
  category?: Category;
  description?: string;
  location?: string;
  emoji?: string;
  photo?: string;
  clues?: PrivateClue[];
}

export function ComposerSheet({ initial, onClose }: { initial: ComposerPrefill; onClose: () => void }) {
  const { state, addPost } = useApp();
  const { push } = useToast();
  const ai = state.settings.ai;

  const [kind, setKind] = useState<ItemKind>(initial.kind ?? "lost");
  const [title, setTitle] = useState(initial.title ?? "");
  const [category, setCategory] = useState<Category>(initial.category ?? "Everyday");
  const [description, setDescription] = useState(initial.description ?? "");
  const [location, setLocation] = useState(initial.location ?? "");
  const [occurredAt, setOccurredAt] = useState(toLocalInput(new Date().toISOString()));
  const [emoji, setEmoji] = useState(initial.emoji ?? "📦");
  const [photo, setPhoto] = useState(initial.photo ?? "");
  const [photoHash, setPhotoHash] = useState("");
  const [clue1, setClue1] = useState(initial.clues?.[0]?.question ?? "");
  const [answer1, setAnswer1] = useState(initial.clues?.[0]?.answer ?? "");
  const [clue2, setClue2] = useState(initial.clues?.[1]?.question ?? "");
  const [answer2, setAnswer2] = useState(initial.clues?.[1]?.answer ?? "");
  const [suggestion, setSuggestion] = useState("");
  const [beforeSuggestion, setBeforeSuggestion] = useState("");
  const [busy, setBusy] = useState<"polish" | "clues" | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const findings = useMemo(() => scanText(`${title} ${description}`), [title, description]);

  const leakedAnswer = useMemo(() => {
    if (kind !== "found") return false;
    const haystack = `${title} ${description}`.toLowerCase();
    return [answer1, answer2].some((answer) => answer.trim().length > 3 && haystack.includes(answer.trim().toLowerCase()));
  }, [kind, title, description, answer1, answer2]);

  async function pickPhoto(file?: File) {
    if (!file) return;
    try {
      const data = await fileToImage(file);
      setPhoto(data);
      try {
        setPhotoHash(await computeImageHash(data));
      } catch {
        setPhotoHash("");
      }
    } catch (error) {
      push(error instanceof Error ? error.message : "Could not add that photo.", "error");
    }
  }

  async function polish() {
    if (description.trim().length < 10) {
      push("Write a sentence or two first, then let the assistant tidy it.", "info");
      return;
    }
    setBusy("polish");
    try {
      const result = await requestAssist(
        "polish",
        { kind: kind === "lost" ? "lost item" : "found item", category, title, location, description },
        ai,
      );
      setBeforeSuggestion(description);
      setSuggestion(result.text);
    } catch (error) {
      push(error instanceof Error ? error.message : "The assistant is unavailable.", "error");
    } finally {
      setBusy(null);
    }
  }

  async function suggestClues() {
    setBusy("clues");
    try {
      const result = await requestAssist("suggest-clues", { category, title, description }, ai);
      const lines = result.text
        .split("\n")
        .map((line) => line.replace(/^\s*\d+[.)]\s*/, "").trim())
        .filter(Boolean);
      if (lines[0]) setClue1(lines[0].slice(0, 120));
      if (lines[1]) setClue2(lines[1].slice(0, 120));
      push(result.engine === "ai" ? "Two questions drafted with your AI key." : "Two questions drafted. Edit them to fit.", "info");
    } catch (error) {
      push(error instanceof Error ? error.message : "Could not draft questions.", "error");
    } finally {
      setBusy(null);
    }
  }

  function validate(): string[] {
    const issues: string[] = [];
    if (title.trim().length < 8) issues.push("Give the item a title of at least 8 characters.");
    if (description.trim().length < 20) issues.push("Add a little more detail so neighbours can help.");
    if (location.trim().length < 3) issues.push("Where did this happen? A landmark or street is enough.");
    if (kind === "found") {
      if (!clue1.trim() || !answer1.trim() || !clue2.trim() || !answer2.trim()) {
        issues.push("Found items need two private questions and their answers.");
      }
      if (answer1.trim().length < 2 || answer2.trim().length < 2) {
        issues.push("Private answers need at least a couple of characters to be useful.");
      }
    }
    return issues;
  }

  function publish(event: React.FormEvent) {
    event.preventDefault();
    const issues = validate();
    if (issues.length) {
      setErrors(issues);
      return;
    }
    addPost({
      kind,
      category,
      title: title.trim().slice(0, 90),
      description: description.trim().slice(0, 600),
      location: location.trim().slice(0, 90),
      occurredAt: new Date(occurredAt).toISOString(),
      emoji,
      palette: paletteForCategory(category),
      photo: photo || undefined,
      imageHash: photo ? photoHash || undefined : undefined,
      clues:
        kind === "found"
          ? [
              { question: clue1.trim(), answer: answer1.trim() },
              { question: clue2.trim(), answer: answer2.trim() },
            ]
          : [],
    });
    track("post_created", { kind, category, hasPhoto: Boolean(photo), hasClues: kind === "found" });
    push(kind === "found" ? "Posted. Your proof questions stay private." : "Posted to the neighbourhood feed.");
    onClose();
    window.dispatchEvent(new CustomEvent("yesitshere:posted"));
  }

  const emojiChoices = CATEGORY_EMOJI[category] ?? CATEGORY_EMOJI.Everyday;

  return (
    <Sheet
      open
      wide
      onClose={onClose}
      title={kind === "found" ? "I found something" : "I lost something"}
      description="Public posts are for neighbours. Proof details stay private until someone claims."
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="composer-form" className="btn btn-primary">
            <Check size={17} aria-hidden /> Post to the neighbourhood
          </button>
        </>
      }
    >
      <form id="composer-form" onSubmit={publish} className="stack" style={{ gap: 16 }}>
        <div className="segmented" role="group" aria-label="What happened?">
          <button type="button" aria-pressed={kind === "lost"} onClick={() => setKind("lost")}>
            I lost something
          </button>
          <button type="button" aria-pressed={kind === "found"} onClick={() => setKind("found")}>
            I found something
          </button>
        </div>

        <label className="field">
          <span>
            What should people look for?
            <span className="char-count">{title.length}/90</span>
          </span>
          <input
            className="input"
            value={title}
            maxLength={90}
            onChange={(event) => setTitle(event.target.value)}
            placeholder={kind === "lost" ? "e.g. Silver camera with a red flower sticker" : "e.g. Camera found by the flower stall"}
            required
          />
        </label>

        <div className="field">
          <span className="field-label">Category</span>
          <div className="chips-wrap" role="group" aria-label="Category">
            {CATEGORIES.map((value) => (
              <button
                key={value}
                type="button"
                className={`chip cat-${categorySlug(value)}`}
                aria-pressed={category === value}
                onClick={() => {
                  setCategory(value);
                  setEmoji(CATEGORY_EMOJI[value][0]);
                }}
              >
                <span className="chip-dot" aria-hidden /> {value}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <span className="field-label">
            Pick an icon <small>{emojiChoices.length} suggestions</small>
          </span>
          <div className="emoji-row" role="group" aria-label="Item icon">
            {emojiChoices.map((choice) => (
              <button
                key={choice}
                type="button"
                className="emoji-choice"
                aria-pressed={emoji === choice}
                aria-label={`Use ${choice}`}
                onClick={() => setEmoji(choice)}
              >
                {choice}
              </button>
            ))}
          </div>
        </div>

        <label className="field">
          <span>
            Tell the neighbourhood a little more
            <span className="char-count">{description.length}/600</span>
          </span>
          <textarea
            className="textarea"
            rows={4}
            maxLength={600}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Colour, size, what makes it recognisable — but leave out the details you would use to prove ownership."
            required
          />
        </label>

        <div className="composer-tools">
          <button type="button" className="btn btn-soft btn-sm" onClick={polish} disabled={busy === "polish"}>
            {busy === "polish" ? <Loader2 className="spin" size={15} aria-hidden /> : <Wand2 size={15} aria-hidden />}
            {busy === "polish" ? "Tidying…" : "Polish my wording"}
          </button>
          <span className="tiny muted">
            {ai.enabled ? "Uses your AI key" : "Works offline — add a key in Settings for smarter help"}
          </span>
        </div>

        {suggestion ? (
          <div className="suggestion">
            <div className="spread">
              <b>
                <Sparkles size={14} aria-hidden /> Suggested wording
              </b>
              <button type="button" className="icon-btn" onClick={() => setSuggestion("")} aria-label="Dismiss suggestion">
                <Trash2 size={15} aria-hidden />
              </button>
            </div>
            <p>{suggestion}</p>
            <div className="row" style={{ marginTop: 8 }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setDescription(suggestion.split("\n\n")[0].slice(0, 600));
                  setSuggestion("");
                }}
              >
                <Check size={14} aria-hidden /> Use this
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setDescription(beforeSuggestion);
                  setSuggestion("");
                }}
              >
                Keep mine
              </button>
            </div>
          </div>
        ) : null}

        {findings.length ? (
          <div className="findings" role="status">
            <div className="findings-head">
              <AlertTriangle size={15} aria-hidden />
              <b>Check before you post</b>
            </div>
            <ul>
              {findings.map((finding) => (
                <li key={finding.id}>
                  <strong>{finding.label}</strong> — {finding.advice}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="form-row">
          <label className="field">
            <span>Where was it {kind === "lost" ? "lost" : "found"}?</span>
            <div className="input-icon">
              <MapPin aria-hidden />
              <input
                className="input"
                value={location}
                maxLength={90}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="Landmark, street or area"
                required
              />
            </div>
          </label>
          <label className="field">
            <span>When?</span>
            <input
              className="input"
              type="datetime-local"
              value={occurredAt}
              onChange={(event) => setOccurredAt(event.target.value)}
            />
          </label>
        </div>

        <div className="field">
          <span className="field-label">
            Photo <small>optional · stays on this device</small>
          </span>
          {photo ? (
            <div className="photo-preview">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo} alt="Your attached photo" />
              <button type="button" className="btn btn-sm" onClick={() => { setPhoto(""); setPhotoHash(""); }}>
                <Trash2 size={14} aria-hidden /> Remove
              </button>
            </div>
          ) : (
            <button type="button" className="upload-drop" onClick={() => fileRef.current?.click()}>
              <ImagePlus size={20} aria-hidden />
              <span>
                <b>Add a photo</b>
                <small>JPG or PNG. Resized here before it is stored.</small>
              </span>
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) => pickPhoto(event.target.files?.[0])}
            tabIndex={-1}
          />
        </div>

        {kind === "found" ? (
          <section className="private-checks">
            <div className="spread">
              <div>
                <b>
                  <Lock size={14} aria-hidden /> Private proof questions
                </b>
                <p className="hint">
                  Only a claimant sees these. Answers never appear in the public post — and never leave this device.
                </p>
              </div>
              <button type="button" className="btn btn-soft btn-sm" onClick={suggestClues} disabled={busy === "clues"}>
                {busy === "clues" ? <Loader2 className="spin" size={14} aria-hidden /> : <Sparkles size={14} aria-hidden />}
                Suggest
              </button>
            </div>

            <div className="form-row">
              <label className="field">
                <span>Question 1</span>
                <input
                  className="input"
                  value={clue1}
                  maxLength={120}
                  onChange={(event) => setClue1(event.target.value)}
                  placeholder="What colour is the card inside?"
                />
              </label>
              <label className="field">
                <span>
                  Correct answer 1 <small>private</small>
                </span>
                <input
                  className="input"
                  value={answer1}
                  maxLength={120}
                  onChange={(event) => setAnswer1(event.target.value)}
                  placeholder="Only the owner knows"
                />
              </label>
            </div>
            <div className="form-row">
              <label className="field">
                <span>Question 2</span>
                <input
                  className="input"
                  value={clue2}
                  maxLength={120}
                  onChange={(event) => setClue2(event.target.value)}
                  placeholder="What initials are embossed inside?"
                />
              </label>
              <label className="field">
                <span>
                  Correct answer 2 <small>private</small>
                </span>
                <input
                  className="input"
                  value={answer2}
                  maxLength={120}
                  onChange={(event) => setAnswer2(event.target.value)}
                  placeholder="Only the owner knows"
                />
              </label>
            </div>

            {leakedAnswer ? (
              <p className="error-text">
                <AlertTriangle size={13} aria-hidden /> One of your private answers appears in the public description. Move
                it into the answer field only.
              </p>
            ) : null}
          </section>
        ) : (
          <div className="notice">
            <Eye aria-hidden />
            <span>
              If you have a photo, avoid showing a full serial number or anything that only a finder should describe back
              to you.
            </span>
          </div>
        )}

        {errors.length ? (
          <div className="notice notice-lost" role="alert">
            <AlertTriangle aria-hidden />
            <ul>
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <p className="hint">
          <ShieldCheck size={13} aria-hidden /> Shared with the {state.settings.neighborhood} neighbourhood. Saved on this
          device until a community backend is connected.
        </p>
      </form>
    </Sheet>
  );
}
