# yesitshere — vector illustration pack

Original, lightweight SVG artwork used across the feed, the item pages, the empty states and the
marketing pages. Every file is self-contained: no external images, fonts, scripts or icon libraries.
SVGs use transparent backgrounds unless the illustration itself includes a scene or card.

## Assets

| File | Used for |
|---|---|
| `brand-mark.svg` | Reference brand badge (the live mark is drawn inline in `LogoMark`) |
| `item-pet.svg` | Pets |
| `item-camera.svg` | Phones and electronics |
| `item-wallet.svg` | Wallets and jewellery |
| `item-keys.svg` | Keys and everyday items |
| `item-backpack.svg` | Bags and bikes |
| `item-passport.svg` | Documents and glasses |
| `smart-match.svg` | Matches page empty state and the "how it works" hero |
| `safe-handover.svg` | Safety guide hero |
| `empty-search.svg` | No search results |
| `community-neighbors.svg` | About page hero |

The app serves these from `/public/illustrations/` and maps them by category in
`lib/emoji.ts` (`illustrationForCategory`). A photo on a post always takes priority.

## Usage

```tsx
import { illustrationForCategory } from "@/lib/emoji";

<img className="post-art-illustration" src={illustrationForCategory(post.category) ?? ""} alt="" aria-hidden />
```

Illustrations are decorative: the post title and category carry the meaning, so `alt=""` with
`aria-hidden` is correct. Keep user-uploaded photos separate from public verification clues.

## Notes

The drop-shadow filters use `filterUnits="userSpaceOnUse"`. Without it, the filter region is
interpreted as bounding-box fractions and the artwork disappears in Chrome and Safari.

## Licensing

Authored for this project and shipped with it under the repository's MIT licence. The object
depictions are illustrative, not photographs of actual recovered property.
