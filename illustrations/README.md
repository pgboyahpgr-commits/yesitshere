# We Found It — vector illustration pack

Original, lightweight SVG artwork made for the We Found It lost-and-found UI. All files are self-contained: no external images, fonts, scripts, or icon libraries. SVGs use transparent backgrounds unless the illustration itself includes a scene/card.

## Assets

| File | Suggested use |
|---|---|
| `brand-mark.svg` | App logo / brand badge |
| `item-pet.svg` | Lost or found pet cards |
| `item-camera.svg` | Camera and electronics listings |
| `item-wallet.svg` | Wallet / accessories listings |
| `item-keys.svg` | Keys and everyday-item listings |
| `item-backpack.svg` | Bag / general item listings |
| `item-passport.svg` | Documents / travel items |
| `smart-match.svg` | Match explanation, empty state, or feature panel |
| `safe-handover.svg` | Safety guidance and handover panel |
| `empty-search.svg` | No search results / no match state |
| `community-neighbors.svg` | Community page, onboarding, or sidebar card |

## Use in this Next.js app

The feed currently selects an illustration from the post's category/title and renders the matching file. All assets are served from `/illustrations/`:

```tsx
<img src="/illustrations/item-camera.svg" alt="" />
```

For a meaningful image, provide an accessible `alt` description. For decorative art accompanying equivalent text, `alt=""` is appropriate. Keep user-uploaded photos separate from public verification clues.

## Licensing

These SVGs were authored for this project. They may be modified and reused within We Found It. The object depictions are illustrative, not photographs of actual recovered property.
