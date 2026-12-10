import type { Category, Palette } from "./types";

export const CATEGORY_EMOJI: Record<Category, string[]> = {
  Pets: ["🐕", "🐈", "🐾", "🦜", "🐇", "🐢"],
  Phones: ["📱", "📲", "🔋", "📵"],
  Electronics: ["📷", "💻", "🎧", "⌚", "🎮", "🖥️"],
  Wallets: ["👛", "💳", "🪪", "💼"],
  Keys: ["🔑", "🗝️", "🔐", "🏠"],
  Bags: ["🎒", "👜", "🧳", "👝", "🛍️"],
  Bikes: ["🚲", "🛴", "🛵", "🪖", "🚴"],
  Glasses: ["🕶️", "👓", "🥽"],
  Jewellery: ["💍", "📿", "⌚", "🧿"],
  Documents: ["🛂", "📄", "📁", "🎫"],
  Everyday: ["📦", "🧸", "☂️", "🧢", "🎸", "🍼", "🔧"],
};

export const PALETTES: Palette[] = ["dawn", "mint", "lilac", "sky", "sand", "rose", "ocean", "ember"];

export const CATEGORY_BLURB: Record<Category, string> = {
  Pets: "Dogs, cats and other companions",
  Phones: "Phones and handsets",
  Electronics: "Cameras, laptops, audio",
  Wallets: "Wallets, purses and cardholders",
  Keys: "Keys, fobs and keyrings",
  Bags: "Backpacks, totes and luggage",
  Bikes: "Bikes, scooters and helmets",
  Glasses: "Spectacles and sunglasses",
  Jewellery: "Rings, chains and keepsakes",
  Documents: "Passports, cards and papers",
  Everyday: "Everything else",
};

export function emojiForCategory(category: Category): string {
  return CATEGORY_EMOJI[category]?.[0] ?? "📦";
}

export function paletteForCategory(category: Category): Palette {
  const map: Record<Category, Palette> = {
    Pets: "ember",
    Phones: "sky",
    Electronics: "sand",
    Wallets: "lilac",
    Keys: "rose",
    Bags: "dawn",
    Bikes: "mint",
    Glasses: "ocean",
    Jewellery: "lilac",
    Documents: "ocean",
    Everyday: "dawn",
  };
  return map[category] ?? "dawn";
}
