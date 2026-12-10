"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_PROFILE, DEFAULT_SETTINGS, buildSeed } from "./seed";
import type { AppState, Claim, Comment, Post, PrivateClue, Profile, Settings, Verdict } from "./types";

const STORAGE_KEY = "yesitshere.state.v1";
const STATE_VERSION = 1;

export interface NewPostInput {
  kind: Post["kind"];
  category: Post["category"];
  title: string;
  description: string;
  location: string;
  occurredAt: string;
  emoji: string;
  palette: Post["palette"];
  photo?: string;
  imageHash?: string;
  clues: PrivateClue[];
}

export function freshState(): AppState {
  return {
    version: STATE_VERSION,
    posts: buildSeed(),
    profile: { ...DEFAULT_PROFILE },
    settings: { ...DEFAULT_SETTINGS, ai: { ...DEFAULT_SETTINGS.ai } },
    likedIds: [],
    savedIds: [],
    readNotificationIds: [],
  };
}

function isState(value: unknown): value is AppState {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<AppState>;
  return Array.isArray(candidate.posts) && Boolean(candidate.profile) && Boolean(candidate.settings);
}

/**
 * Older saves may hold claims written before transcripts existed, which made the
 * proof room show "0 statements". Rebuild the transcript from the answers that
 * are already stored, so no claim is ever silent on an upgraded device.
 */
function withClaimTranscripts(posts: Post[]): Post[] {
  return posts.map((post) => {
    if (!post.claims?.length) return post;
    return {
      ...post,
      claims: post.claims.map((claim) => {
        if (claim.transcript?.length) return claim;
        const createdAt = claim.createdAt ?? new Date().toISOString();
        return {
          ...claim,
          transcript: [
            ...post.clues.map((clue, index) => ({
              id: `stmt-${claim.id}-${index}`,
              question: clue.question,
              body: claim.answers[index] ?? "",
              createdAt,
              source: "claim" as const,
            })),
            ...(claim.note
              ? [{ id: `stmt-${claim.id}-note`, body: claim.note, createdAt, source: "claim" as const }]
              : []),
          ],
        };
      }),
    };
  });
}

function load(): AppState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!isState(parsed)) return null;
    return {
      ...freshState(),
      ...parsed,
      version: STATE_VERSION,
      posts: withClaimTranscripts(parsed.posts),
      settings: { ...DEFAULT_SETTINGS, ...parsed.settings, ai: { ...DEFAULT_SETTINGS.ai, ...parsed.settings.ai } },
      profile: { ...DEFAULT_PROFILE, ...parsed.profile },
    };
  } catch {
    return null;
  }
}

export function uid(prefix = "id"): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

interface StoreValue {
  state: AppState;
  ready: boolean;
  storageError: string | null;
  clearStorageError: () => void;
  like: (postId: string) => void;
  toggleSave: (postId: string) => void;
  addComment: (postId: string, body: string) => void;
  addPost: (input: NewPostInput) => string;
  addClaim: (postId: string, answers: string[], note: string) => void;
  addFollowUp: (postId: string, claimId: string, question: string, answer: string) => void;
  saveVerdict: (postId: string, verdict: Verdict) => void;
  reunite: (postId: string, claimId?: string, place?: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  updateProfile: (patch: Partial<Profile>) => void;
  markNotificationsRead: (ids: string[]) => void;
  reset: () => void;
  isLiked: (postId: string) => boolean;
  isSaved: (postId: string) => boolean;
  myPosts: Post[];
  pendingClaims: number;
}

const StoreContext = createContext<StoreValue | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => freshState());
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const skipSave = useRef(true);

  useEffect(() => {
    const loaded = load();
    if (loaded) setState(loaded);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (skipSave.current) {
      skipSave.current = false;
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setStorageError(null);
    } catch {
      setStorageError("This device ran out of room for saved posts. Remove a large photo and try again.");
    }
  }, [state, ready]);

  /* Theme: follow the OS by default, honour an explicit choice, react live. */
  useEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const apply = () => {
      const choice = state.settings.theme;
      const resolved = choice === "system" ? (media.matches ? "dark" : "light") : choice;
      root.dataset.theme = resolved;
      root.style.colorScheme = resolved;
    };

    apply();
    if (state.settings.theme !== "system") return;
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [state.settings.theme, ready]);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.dataset.motion = state.settings.reduceMotion ? "reduced" : "full";
  }, [state.settings.reduceMotion, ready]);

  const like = useCallback((postId: string) => {
    setState((current) => {
      const liked = current.likedIds.includes(postId);
      return {
        ...current,
        likedIds: liked ? current.likedIds.filter((id) => id !== postId) : [...current.likedIds, postId],
        posts: current.posts.map((post) =>
          post.id === postId ? { ...post, likes: Math.max(0, post.likes + (liked ? -1 : 1)) } : post,
        ),
      };
    });
  }, []);

  const toggleSave = useCallback((postId: string) => {
    setState((current) => {
      const isSaved = current.savedIds.includes(postId);
      return {
        ...current,
        savedIds: isSaved ? current.savedIds.filter((id) => id !== postId) : [...current.savedIds, postId],
      };
    });
  }, []);

  const addComment = useCallback(
    (postId: string, body: string) => {
      setState((current) => {
        const comment: Comment = {
          id: uid("comment"),
          author: current.profile,
          body,
          createdAt: new Date().toISOString(),
        };
        return {
          ...current,
          posts: current.posts.map((post) =>
            post.id === postId ? { ...post, comments: [...post.comments, comment] } : post,
          ),
        };
      });
    },
    [],
  );

  const addPost = useCallback((input: NewPostInput) => {
    const id = uid(input.kind);
    setState((current) => {
      const post: Post = {
        id,
        kind: input.kind,
        category: input.category,
        title: input.title,
        description: input.description,
        location: input.location,
        area: current.settings.neighborhood,
        occurredAt: input.occurredAt,
        createdAt: new Date().toISOString(),
        author: current.profile,
        emoji: input.emoji,
        palette: input.palette,
        likes: 0,
        comments: [],
        clues: input.clues,
        claims: [],
        status: "open",
        photo: input.photo,
        imageHash: input.imageHash,
      };
      return { ...current, posts: [post, ...current.posts] };
    });
    return id;
  }, []);

  const addClaim = useCallback((postId: string, answers: string[], note: string) => {
    setState((current) => {
      const post = current.posts.find((entry) => entry.id === postId);
      if (!post) return current;
      const claim: Claim = {
        id: uid("claim"),
        postId,
        author: current.profile,
        answers,
        note: note.trim() || undefined,
        createdAt: new Date().toISOString(),
        status: "pending",
        transcript: [
          ...post.clues.map((clue, index) => ({
            id: uid("stmt"),
            question: clue.question,
            body: answers[index] ?? "",
            createdAt: new Date().toISOString(),
            source: "claim" as const,
          })),
          ...(note.trim()
            ? [
                {
                  id: uid("stmt"),
                  body: note.trim(),
                  createdAt: new Date().toISOString(),
                  source: "claim" as const,
                },
              ]
            : []),
        ],
      };
      return {
        ...current,
        posts: current.posts.map((entry) =>
          entry.id === postId ? { ...entry, claims: [...entry.claims, claim] } : entry,
        ),
      };
    });
  }, []);

  const addFollowUp = useCallback((postId: string, claimId: string, question: string, answer: string) => {
    setState((current) => ({
      ...current,
      posts: current.posts.map((post) => {
        if (post.id !== postId) return post;
        return {
          ...post,
          claims: post.claims.map((claim) =>
            claim.id === claimId
              ? {
                  ...claim,
                  transcript: [
                    ...(claim.transcript ?? []),
                    {
                      id: uid("stmt"),
                      question,
                      body: answer,
                      createdAt: new Date().toISOString(),
                      source: "follow-up" as const,
                    },
                  ],
                }
              : claim,
          ),
        };
      }),
    }));
  }, []);

  const saveVerdict = useCallback((postId: string, verdict: Verdict) => {
    setState((current) => ({
      ...current,
      posts: current.posts.map((post) => (post.id === postId ? { ...post, verdict } : post)),
    }));
  }, []);

  const reunite = useCallback((postId: string, claimId?: string, place?: string) => {
    setState((current) => ({
      ...current,
      posts: current.posts.map((post) => {
        if (post.id !== postId) return post;
        return {
          ...post,
          status: "reunited",
          reunitedAt: new Date().toISOString(),
          reunitedWith: place ?? post.reunitedWith ?? "Returned to its owner",
          claims: claimId
            ? post.claims.map((claim) => ({
                ...claim,
                status: claim.id === claimId ? "accepted" : claim.status === "pending" ? "declined" : claim.status,
              }))
            : post.claims,
        };
      }),
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setState((current) => ({ ...current, settings: { ...current.settings, ...patch } }));
  }, []);

  const updateProfile = useCallback((patch: Partial<Profile>) => {
    setState((current) => ({
      ...current,
      profile: { ...current.profile, ...patch },
      posts: current.posts.map((post) =>
        post.author.handle === current.profile.handle ? { ...post, author: { ...post.author, ...patch } } : post,
      ),
    }));
  }, []);

  const markNotificationsRead = useCallback((ids: string[]) => {
    setState((current) => ({
      ...current,
      readNotificationIds: Array.from(new Set([...current.readNotificationIds, ...ids])),
    }));
  }, []);

  const reset = useCallback(() => {
    const next = freshState();
    setState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* the demo still works in memory */
    }
  }, []);

  const liked = useMemo(() => new Set(state.likedIds), [state.likedIds]);
  const saved = useMemo(() => new Set(state.savedIds), [state.savedIds]);

  const myPosts = useMemo(
    () => state.posts.filter((post) => post.author.handle === state.profile.handle),
    [state.posts, state.profile.handle],
  );

  const pendingClaims = useMemo(
    () =>
      state.posts.reduce(
        (total, post) =>
          total + (post.author.handle === state.profile.handle && post.status === "open"
            ? post.claims.filter((claim) => claim.status === "pending").length
            : 0),
        0,
      ),
    [state.posts, state.profile.handle],
  );

  const value: StoreValue = {
    state,
    ready,
    storageError,
    clearStorageError: () => setStorageError(null),
    like,
    toggleSave,
    addComment,
    addPost,
    addClaim,
    addFollowUp,
    saveVerdict,
    reunite,
    updateSettings,
    updateProfile,
    markNotificationsRead,
    reset,
    isLiked: (postId) => liked.has(postId),
    isSaved: (postId) => saved.has(postId),
    myPosts,
    pendingClaims,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useApp(): StoreValue {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useApp must be used inside AppStoreProvider");
  return context;
}
