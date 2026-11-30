# Design system

Oakshield uses a quiet, iOS-like product chrome: near-black and warm paper, one forest accent, and status color only for verification outcomes.

## Tokens

Defined in `src/styles.css`.

| Token | Dark | Light | Use |
| --- | --- | --- | --- |
| background | `#0C0E0D` | `#F5F5F2` | Page |
| surface | `#151816` | `#FBFBF9` | Panels |
| elevated | `#1C201D` | `#E8E9E4` | Tracks and hover |
| foreground | `#F2F4F1` | `#111411` | Primary text and primary buttons |
| muted | `#A3ABA4` | `#5C665F` | Secondary text, lifted for contrast |
| accent | `#8FB59A` | `#3E6249` | Focus, active workspace mark, logo dot |
| ok | `#7DBA9A` | `#1D6B45` | Verified |
| warn | `#E0BC78` | `#8A5E16` | Revoked, wrong network |
| danger | `#E39A9A` | `#9D3D3D` | Mismatch and blocking failures |

Muted and status colors are refined from the starting palette so body text holds up on both themes. Primary actions are ink-on-paper or paper-on-ink, not forest fills. Green is reserved for verification and small identity marks.

## Type

Geist for interface text. Geist Mono for addresses, ids, and fingerprints. System fonts are the fallback.

## Shape

Radius scale: 8, 12, 16, 28. Panels use 28px with 16px padding so inner 12px controls sit concentrically. Segmented tracks use 16px outside and 12px for the selected item.

## Motion

Page enter, result swaps, dialogs, and the mobile sheet use opacity and transform. Durations are 150–400ms. `prefers-reduced-motion: reduce` collapses animation and transition time.

## Mark

The in-app mark is a shield with a growth ring and a short stem, matching the favicon geometry. It is monochrome except for a small accent dot and stem.

## Not used

No emoji icons, neon glow, cyberpunk grids, decorative charts, or gradient meshes. Navigation uses one translucent bar.
