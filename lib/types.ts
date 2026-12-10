/**
 * Domain types for yesitshere.
 * Kept framework-free so they can be shared by the client store, route handlers and tests.
 */

export type ItemKind = "lost" | "found";
export type PostStatus = "open" | "reunited";
export type ClaimStatus = "pending" | "accepted" | "declined";

export type Palette = "dawn" | "mint" | "lilac" | "sky" | "sand" | "rose" | "ocean" | "ember";

export const CATEGORIES = [
  "Pets",
  "Phones",
  "Electronics",
  "Wallets",
  "Keys",
  "Bags",
  "Bikes",
  "Glasses",
  "Jewellery",
  "Documents",
  "Everyday",
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface Author {
  name: string;
  handle: string;
  initials: string;
  palette: Palette;
  verified?: boolean;
}

export interface Comment {
  id: string;
  author: Author;
  body: string;
  createdAt: string;
}

export interface PrivateClue {
  question: string;
  answer: string;
}

export interface Statement {
  id: string;
  body: string;
  createdAt: string;
  /** Who recorded it: the claimant's own answer, or a reply the finder typed in. */
  source: "claim" | "follow-up";
  question?: string;
}

export interface Claim {
  id: string;
  postId: string;
  author: Author;
  answers: string[];
  note?: string;
  createdAt: string;
  status: ClaimStatus;
  /** Filled in by the private evidence comparison. Never a verdict. */
  score?: number;
  reasons?: string[];
  /** Everything this claimant has said, so the agent panel has a real record. */
  transcript?: Statement[];
}

export interface Verdict {
  claimId: string;
  confidence: number;
  headline: string;
  reasoning: string[];
  openQuestions: string[];
  createdAt: string;
  engine: "local" | "ai";
}

export interface Post {
  id: string;
  kind: ItemKind;
  category: Category;
  title: string;
  description: string;
  location: string;
  area: string;
  /** When the item was lost / found. */
  occurredAt: string;
  createdAt: string;
  author: Author;
  emoji: string;
  palette: Palette;
  likes: number;
  comments: Comment[];
  clues: PrivateClue[];
  claims: Claim[];
  status: PostStatus;
  reunitedAt?: string;
  reunitedWith?: string;
  photo?: string;
  /** 64-bit average-hash fingerprint of the photo, used for visual matching. */
  imageHash?: string;
  /** Recorded outcome of the two-agent proof review, if the finder ran one. */
  verdict?: Verdict;
}

export interface Profile extends Author {
  bio: string;
  joinedAt: string;
  neighborhood: string;
}

export type AiProvider = "none" | "gemini" | "openai" | "anthropic" | "openrouter" | "groq";

export interface AiSettings {
  enabled: boolean;
  provider: AiProvider;
  model: string;
  apiKey: string;
}

export interface Settings {
  theme: "system" | "light" | "dark";
  reduceMotion: boolean;
  neighborhood: string;
  ai: AiSettings;
  /** Set once the welcome tour has been dismissed. */
  touredAt?: string;
}

export interface AppState {
  version: number;
  posts: Post[];
  profile: Profile;
  settings: Settings;
  likedIds: string[];
  savedIds: string[];
  readNotificationIds: string[];
}

/* ---------------------------------- AI ---------------------------------- */

export interface MatchPair {
  lostId: string;
  foundId: string;
  score: number;
  reasons: string[];
  engine: "local" | "ai";
}

export interface MatchResponse {
  matches: MatchPair[];
  engine: "local" | "ai";
  notice?: string;
}

export interface ClaimScore {
  id: string;
  score: number;
  reasons: string[];
  strong: number;
}

export type AssistTask =
  | "polish"
  | "suggest-clues"
  | "safety"
  | "summarize-claims"
  | "suggest-category";

export interface AssistRequest {
  task: AssistTask;
  input: Record<string, string>;
}

export interface AssistResponse {
  ok: boolean;
  engine: "local" | "ai";
  text: string;
  meta?: Record<string, string>;
}
