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

export function categorySlug(category: string): string {
  return category.toLowerCase().replace(/[^a-z]+/g, "-");
}

/**
 * Decorative artwork per category. The pack is original, self-contained SVG so
 * the feed stays fast and crisp at any density; photos still take priority.
 */
const CATEGORY_ART: Record<string, string> = {
  Pets: "/illustrations/item-pet.svg",
  Phones: "/illustrations/item-camera.svg",
  Electronics: "/illustrations/item-camera.svg",
  Wallets: "/illustrations/item-wallet.svg",
  Keys: "/illustrations/item-keys.svg",
  Bags: "/illustrations/item-backpack.svg",
  Bikes: "/illustrations/item-backpack.svg",
  Glasses: "/illustrations/item-passport.svg",
  Jewellery: "/illustrations/item-wallet.svg",
  Documents: "/illustrations/item-passport.svg",
  Everyday: "/illustrations/item-keys.svg",
};

export function illustrationForCategory(category: string): string | null {
  return CATEGORY_ART[category] ?? null;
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
