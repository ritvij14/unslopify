# DESIGN.md

The design direction for this project. Read it before any UI work. Update it when a decision changes.

## Direction

- **Who and what:** <the user, and the one job of the product or screen>
- **Feel:** <three adjectives>, not <one thing it must not feel like>
- **References:**
  - <product or site>: <what to take from it>
  - <product or site>: <what to take from it>
- **Signature:** <one memorable detail that belongs to this brand>

## Tokens

### Color

| Role | Value | Used for |
| --- | --- | --- |
| bg | <e.g. oklch(98.5% 0.003 250)> | page background |
| surface | | cards, panels |
| border | | hairlines, inputs |
| text | | body and headings |
| text-muted | | secondary text (must still pass 4.5:1) |
| accent | | primary action, selection, focus, links. Nothing else. |
| success / warning / danger | | state only |

### Type

- Display: <font>, because <reason>
- Text: <font>, because <reason>
- Mono (code and data only): <font>
- Scale (ratio <1.2 / 1.25>): <e.g. 12, 14, 16, 20, 25, 31, 39>
- Weights: <e.g. 400, 500, 600>
- Body: <size> / <line-height>. Measure max <65ch>.

### Space, shape, depth

- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128
- Radii: <e.g. 6 / 10 / 16>, full for pills and avatars only
- Shadows: raised <value>, floating <value>, overlay <value>
- Borders: 1px <color>

### Motion

- Micro: <120ms>. UI: <200ms>. Large: <320ms>.
- Easing: enter <cubic-bezier(0.23, 1, 0.32, 1)>, move <ease-in-out>
- Reduced motion: <what replaces movement>

## Components

- Buttons: <primary, secondary, ghost, destructive. Heights. Where each is used.>
- Inputs: <height, label placement, error style>
- Cards: <when to use a card at all>
- Tables and lists: <row height, alignment, actions>

## Bans for this project

- <e.g. No gradient text>
- <e.g. No eyebrow labels above section headings>
- <e.g. No emoji in UI>
- <e.g. No icons in tinted squares>

## Corrections log

Rules learned from feedback. Newest first.

- <date>: <rule>, because <what went wrong>
