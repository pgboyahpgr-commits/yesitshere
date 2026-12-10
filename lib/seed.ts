import type { Author, Post, Profile, Settings } from "./types";

export const NEIGHBORHOODS = [
  { id: "north-bank", name: "North Bank", city: "Riverside", members: 2418, reunited: 186 },
  { id: "old-town", name: "Old Town", city: "Riverside", members: 1804, reunited: 143 },
  { id: "central-market", name: "Central Market", city: "Riverside", members: 3122, reunited: 241 },
  { id: "elm-heights", name: "Elm Heights", city: "Riverside", members: 968, reunited: 74 },
] as const;

export const DEFAULT_NEIGHBORHOOD = NEIGHBORHOODS[0].name;

export const AI_PROVIDERS = [
  {
    id: "gemini",
    label: "Google Gemini",
    hint: "aistudio.google.com/apikey",
    models: ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-2.5-pro", "gemini-2.0-flash"],
  },
  {
    id: "openai",
    label: "OpenAI",
    hint: "platform.openai.com/api-keys",
    models: ["gpt-4o-mini", "gpt-4.1-mini", "gpt-4o"],
  },
  {
    id: "anthropic",
    label: "Anthropic",
    hint: "console.anthropic.com",
    models: ["claude-sonnet-4-5", "claude-haiku-4-5", "claude-3-5-haiku-latest"],
  },
  {
    id: "openrouter",
    label: "OpenRouter",
    hint: "openrouter.ai/keys",
    models: ["google/gemini-2.5-flash", "openai/gpt-4o-mini", "anthropic/claude-3.5-haiku", "meta-llama/llama-3.3-70b-instruct"],
  },
  {
    id: "groq",
    label: "Groq",
    hint: "console.groq.com/keys",
    models: ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"],
  },
] as const;

export const DEFAULT_SETTINGS: Settings = {
  theme: "system",
  reduceMotion: false,
  neighborhood: DEFAULT_NEIGHBORHOOD,
  ai: { enabled: false, provider: "gemini", model: "gemini-2.5-flash", apiKey: "" },
};

export const DEFAULT_PROFILE: Profile = {
  name: "Alex Morgan",
  handle: "alex",
  initials: "AM",
  palette: "dawn",
  verified: true,
  bio: "Lost a wallet, found a community. Riverside since 2021.",
  joinedAt: "2024-03-11T10:00:00.000Z",
  neighborhood: DEFAULT_NEIGHBORHOOD,
};

const person = (name: string, handle: string, palette: Author["palette"], verified = false): Author => ({
  name,
  handle,
  initials: name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase(),
  palette,
  verified,
});

export const PEOPLE = {
  priya: person("Priya Sharma", "priya", "ember", true),
  jordan: person("Jordan Kim", "jordank", "mint"),
  maya: person("Maya Lopez", "mayal", "sand"),
  noah: person("Noah Patel", "noahp", "sky"),
  rhea: person("Rhea Dsouza", "rhea", "ocean"),
  ari: person("Ari Tan", "arit", "rose"),
  sam: person("Sam Rivera", "samr", "lilac"),
  taylor: person("Taylor Wu", "taylorw", "sky"),
  ines: person("Ines Okafor", "ines", "dawn", true),
  dev: person("Dev Nair", "devn", "mint"),
} as const;

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/**
 * Builds the seeded neighborhood. Timestamps are relative so the demo always
 * looks like a living feed rather than an archived screenshot.
 */
function buildSeedInternal(now: number): Post[] {
  const at = (msAgo: number) => new Date(now - msAgo).toISOString();

  return [
    {
      id: "milo-found",
      kind: "found",
      category: "Pets",
      title: "Small cream corgi found by the footbridge",
      description:
        "Small cream corgi, blue collar, sitting by the footbridge in Riverside Park looking a bit lost. I sat with her until she calmed down — very gentle, loves a scratch behind the ears. She is safe with me and my flatmate, with water, a blanket and the vet number ready.",
      location: "Riverside Park · footbridge",
      area: "North Bank",
      occurredAt: at(58 * MINUTE),
      createdAt: at(52 * MINUTE),
      author: PEOPLE.jordan,
      emoji: "🐕",
      palette: "mint",
      likes: 46,
      comments: [
        {
          id: "c-1",
          author: PEOPLE.ari,
          body: "Thank you for staying with her. Sharing this with the dog walkers group now.",
          createdAt: at(41 * MINUTE),
        },
        {
          id: "c-2",
          author: PEOPLE.jordan,
          body: "Still with me — no rush, we're both fine. Please keep the tag detail private when you answer.",
          createdAt: at(23 * MINUTE),
        },
      ],
      clues: [
        { question: "What shape is on the collar tag?", answer: "crescent moon" },
        { question: "What is her name?", answer: "Milo" },
      ],
      claims: [],
      status: "open",
    },
    {
      id: "milo-lost",
      kind: "lost",
      category: "Pets",
      title: "Milo slipped his lead near the riverwalk",
      description:
        "Milo is a small cream corgi with a blue collar and a silver moon tag. He slipped his lead on the riverwalk in Riverside Park just after 8 and headed north. Nervous around traffic, very friendly if you crouch down.",
      location: "Riverside Park · north bank",
      area: "North Bank",
      occurredAt: at(3 * HOUR),
      createdAt: at(2.6 * HOUR),
      author: PEOPLE.priya,
      emoji: "🐕",
      palette: "ember",
      likes: 28,
      comments: [
        {
          id: "c-3",
          author: PEOPLE.dev,
          body: "Saw someone checking the trail around 10 — will keep an eye out on my run tonight.",
          createdAt: at(2 * HOUR),
        },
      ],
      clues: [],
      claims: [],
      status: "open",
    },
    {
      id: "wallet-cedar",
      kind: "found",
      category: "Wallets",
      title: "Black leather wallet found outside the bookshop",
      description:
        "Picked this up on the pavement outside the little bookshop on Cedar Lane. Everything inside is still there. I am not going to list the contents here — happy to verify with the owner privately.",
      location: "Cedar Lane · Old Town",
      area: "Old Town",
      occurredAt: at(6 * HOUR),
      createdAt: at(5 * HOUR),
      author: { ...DEFAULT_PROFILE },
      emoji: "👛",
      palette: "lilac",
      likes: 31,
      comments: [
        {
          id: "c-4",
          author: PEOPLE.ines,
          body: "This is exactly how to post a found wallet. Nice one Alex.",
          createdAt: at(4.4 * HOUR),
        },
      ],
      clues: [
        { question: "What colour is the small card in the window?", answer: "blue" },
        { question: "What initials are embossed inside?", answer: "TW" },
      ],
      claims: [
        {
          id: "claim-tw",
          postId: "wallet-cedar",
          author: PEOPLE.taylor,
          answers: ["blue", "TW"],
          note: "It's mine — the blue card is my transit pass and the initials are on the left flap.",
          createdAt: at(2.2 * HOUR),
          status: "pending",
          transcript: [
            {
              id: "stmt-tw-1",
              question: "What colour is the small card in the window?",
              body: "blue",
              createdAt: at(2.2 * HOUR),
              source: "claim",
            },
            {
              id: "stmt-tw-2",
              question: "What initials are embossed inside?",
              body: "TW",
              createdAt: at(2.2 * HOUR),
              source: "claim",
            },
            {
              id: "stmt-tw-3",
              body: "It's mine — the blue card is my transit pass and the initials are on the left flap.",
              createdAt: at(2.2 * HOUR),
              source: "claim",
            },
          ],
        },
        {
          id: "claim-sr",
          postId: "wallet-cedar",
          author: PEOPLE.sam,
          answers: ["green", "SR"],
          note: "I think I dropped it near the bookshop yesterday evening.",
          createdAt: at(1.4 * HOUR),
          status: "pending",
          transcript: [
            {
              id: "stmt-sr-1",
              question: "What colour is the small card in the window?",
              body: "green",
              createdAt: at(1.4 * HOUR),
              source: "claim",
            },
            {
              id: "stmt-sr-2",
              question: "What initials are embossed inside?",
              body: "SR",
              createdAt: at(1.4 * HOUR),
              source: "claim",
            },
            {
              id: "stmt-sr-3",
              body: "I think I dropped it near the bookshop yesterday evening.",
              createdAt: at(1.4 * HOUR),
              source: "claim",
            },
          ],
        },
      ],
      status: "open",
    },
    {
      id: "camera-market",
      kind: "found",
      category: "Electronics",
      title: "Compact silver camera left by the flower stall",
      description:
        "A small silver Olympus point-and-shoot was on the bench next to the flower stall at closing time. It still has a film roll inside so I would rather not open it. Kept safely with the market office.",
      location: "Central Market · flower row",
      area: "Central Market",
      occurredAt: at(8 * HOUR),
      createdAt: at(7.4 * HOUR),
      author: PEOPLE.maya,
      emoji: "📸",
      palette: "sand",
      likes: 21,
      comments: [],
      clues: [
        { question: "What sticker is on the back of the camera?", answer: "red flower" },
        { question: "What event is on the film roll?", answer: "sister graduation" },
      ],
      claims: [],
      status: "open",
    },
    {
      id: "camera-lost",
      kind: "lost",
      category: "Electronics",
      title: "Lost my silver Olympus at the weekend market",
      description:
        "Silver point-and-shoot with a faded red flower sticker on the back. The roll inside is from my sister's graduation, which is the part that matters to me. Last had it on the bench by the flower stall around 4.",
      location: "Central Market · east ward",
      area: "Central Market",
      occurredAt: at(10 * HOUR),
      createdAt: at(9.2 * HOUR),
      author: PEOPLE.noah,
      emoji: "📷",
      palette: "sky",
      likes: 13,
      comments: [
        {
          id: "c-5",
          author: PEOPLE.maya,
          body: "Check the market office — someone handed in something that sounds similar.",
          createdAt: at(6 * HOUR),
        },
      ],
      clues: [],
      claims: [],
      status: "open",
    },
    {
      id: "keys-garden",
      kind: "found",
      category: "Keys",
      title: "Set of keys with a tiny rocket charm on the garden bench",
      description:
        "Found on the bench by the herb beds at the community garden. A few keys on the ring and a charm I am keeping quiet about so the owner can tell me. They are behind the counter at the cafe next door.",
      location: "Maple Community Garden · midtown",
      area: "Elm Heights",
      occurredAt: at(5.5 * HOUR),
      createdAt: at(5.2 * HOUR),
      author: PEOPLE.ari,
      emoji: "🔑",
      palette: "rose",
      likes: 34,
      comments: [
        {
          id: "c-6",
          author: PEOPLE.rhea,
          body: "That charm sounds familiar — sending this to my building group chat.",
          createdAt: at(4 * HOUR),
        },
      ],
      clues: [
        { question: "How many keys are on the ring?", answer: "three" },
        { question: "What shape is the charm?", answer: "rocket" },
      ],
      claims: [],
      status: "open",
    },
    {
      id: "passport-terminal",
      kind: "lost",
      category: "Documents",
      title: "Navy passport holder with an embroidered sun",
      description:
        "Dark navy holder with a small yellow sun stitched in the corner. It may have slipped out of my tote near the bus terminal ticket machines. Passport number not shared here, obviously — the stitching is enough to identify it.",
      location: "City bus terminal · west end",
      area: "Old Town",
      occurredAt: at(1.2 * DAY),
      createdAt: at(1.1 * DAY),
      author: PEOPLE.rhea,
      emoji: "🛂",
      palette: "ocean",
      likes: 9,
      comments: [
        {
          id: "c-7",
          author: PEOPLE.ines,
          body: "The terminal help desk keeps a lost property box — worth a call before you panic.",
          createdAt: at(20 * HOUR),
        },
      ],
      clues: [],
      claims: [],
      status: "open",
    },
    {
      id: "bike-teal",
      kind: "lost",
      category: "Bikes",
      title: "Teal city bike with a wicker basket, bent left pedal",
      description:
        "Left it locked outside the library for twenty minutes and came back to an empty rack. Teal frame, wicker basket, a sticker of a lighthouse on the top tube. The bent left pedal is the giveaway.",
      location: "Elm Street library",
      area: "Elm Heights",
      occurredAt: at(2.1 * DAY),
      createdAt: at(2 * DAY),
      author: PEOPLE.dev,
      emoji: "🚲",
      palette: "mint",
      likes: 18,
      comments: [],
      clues: [],
      claims: [],
      status: "open",
    },
    {
      id: "glasses-library",
      kind: "found",
      category: "Glasses",
      title: "Round tortoiseshell glasses on the library steps",
      description:
        "Found these on the third step up, folded neatly. Left them with the front desk so they do not get lost again. Describe the case and I will confirm the shelf for you.",
      location: "Elm Street library · entrance",
      area: "Elm Heights",
      occurredAt: at(1.5 * DAY),
      createdAt: at(1.45 * DAY),
      author: PEOPLE.ines,
      emoji: "🕶️",
      palette: "sand",
      likes: 12,
      comments: [],
      clues: [
        { question: "What is the glasses case like?", answer: "green felt" },
        { question: "Which hand has the re-taped arm?", answer: "right" },
      ],
      claims: [],
      status: "open",
    },
    {
      id: "cat-elm",
      kind: "found",
      category: "Pets",
      title: "Ginger cat safe on Elm Street — home now!",
      description:
        "This little one was crying under a parked car on Elm Street. Turns out she lives three doors down and had been out for two nights. Her people came round with biscuits, which is the correct currency.",
      location: "Elm Street · house 42",
      area: "Elm Heights",
      occurredAt: at(3.4 * DAY),
      createdAt: at(3.3 * DAY),
      author: PEOPLE.jordan,
      emoji: "🐈",
      palette: "dawn",
      likes: 87,
      comments: [
        {
          id: "c-8",
          author: PEOPLE.priya,
          body: "Biscuits as currency might be the best thing I have read today.",
          createdAt: at(3 * DAY),
        },
        {
          id: "c-9",
          author: PEOPLE.jordan,
          body: "Update: she is home and extremely unbothered by the drama.",
          createdAt: at(2.9 * DAY),
        },
      ],
      clues: [],
      claims: [],
      status: "reunited",
      reunitedAt: at(2.9 * DAY),
      reunitedWith: "House 42 · Elm Street",
    },
    {
      id: "phone-terminal",
      kind: "lost",
      category: "Phones",
      title: "Graphite phone lost on the 14 bus",
      description:
        "Left it on the seat by the back door on the 14 coming into town. Dark case, a small crack in the corner. I am mostly gutted about the photos, honestly.",
      location: "Route 14 · east end",
      area: "Central Market",
      occurredAt: at(4.5 * DAY),
      createdAt: at(4.4 * DAY),
      author: PEOPLE.sam,
      emoji: "📱",
      palette: "sky",
      likes: 7,
      comments: [],
      clues: [],
      claims: [],
      status: "reunited",
      reunitedAt: at(4 * DAY),
      reunitedWith: "Bus depot lost property",
    },
  ];
}

export const SEED_VERSION = 3;

/**
 * Anchors the seeded neighbourhood to 09:00 UTC of the current day.
 * Server and client therefore build identical timestamps, which keeps
 * hydration deterministic while the demo still looks live.
 */
export function seedAnchor(now = Date.now()): number {
  const DAY = 86_400_000;
  return Math.floor(now / DAY) * DAY + 9 * 3_600_000;
}

export function buildSeed(now = seedAnchor()): Post[] {
  return buildSeedInternal(now);
}
