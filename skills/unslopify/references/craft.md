# Craft details

The detail pass. These are the small choices that separate "it works" from "someone cared". Numbers are starting points, not laws. When the project's design system sets a value, use that value.

## Contents

1. Spacing
2. Type
3. Color
4. Surfaces, borders, radii and shadows
5. Alignment
6. Icons
7. Interaction
8. Motion
9. Images and media
10. Numbers and data
11. Responsive
12. Dark mode
13. Accessibility floor
14. Finishing touches

---

## 1. Spacing

- Use one scale on a 4px base: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128. Every margin, padding and gap comes from it.
- **Proximity:** space inside a group is clearly smaller than space between groups. For example, 8 between label and input, 24 between fields, 48 between form sections.
- Generous section spacing on marketing pages: 96–160px on desktop, 56–80px on mobile. Premium pages look half empty on purpose.
- Dense apps use smaller steps (4, 8, 12, 16) but still one scale.
- Button padding: horizontal about 1.5–2× vertical. Heights about 32–36px in dense apps, 40–44px for normal desktop, at least 44px for touch.
- Equal padding on all sides of a container unless there's a reason. Content touching one edge looks like a bug.
- Mobile keeps at least 16px side padding. Don't carry desktop padding down to 390px.

## 2. Type

- At most 5–6 sizes from one ratio (1.2 for apps, 1.25–1.333 for marketing). Example at 1.25: 12, 14, 16, 20, 25, 31, 39, 49.
- Body 16–18px on the web, 14–15px in dense apps. Never below 12px for anything people must read.
- Line height: 1.5–1.6 for body, 1.1–1.25 for headings, 1.0–1.1 for big display text.
- Tracking: about −0.01 to −0.03em only on display sizes. Body stays at 0. Small caps labels, when used, get +0.04 to +0.08em.
- Measure: 55–75 characters per line (`max-width: 65ch`).
- `text-wrap: balance` on headings. `text-wrap: pretty` on paragraphs.
- Two or three weights. Regular for body, medium or semibold for emphasis and headings. Bold everywhere means nothing is bold.
- Make hierarchy from size, weight and color together. Secondary text is a lighter color, not just smaller.
- Numbers in tables, prices, timers and stats: `font-variant-numeric: tabular-nums`.
- Real punctuation: curly quotes “ ” and apostrophes ’, an ellipsis …, en dash for ranges (9–5), a non-breaking space between a number and its unit (10&nbsp;MB).
- Load fonts with `font-display: swap`. Preload the main text font. Set a fallback stack with similar metrics so the layout doesn't jump.
- Don't fake bold or italic. Load the real weights.

## 3. Color

- **Neutrals carry the UI.** Build 10–12 neutral steps tinted slightly toward the brand hue. `oklch()` keeps steps even.
- **One accent.** Use it for the primary action, selection, focus and links. If everything is colored, nothing stands out. Expressive marketing sites can have a second accent.
- **Semantic colors only for meaning:** success, warning, danger, info. Amber for a drop or a warning, red only for real errors or destructive actions.
- **Contrast:** body text at least 4.5:1. Large text (24px+, or 19px+ bold) and UI boundaries at least 3:1. Check placeholder and disabled text too.
- Secondary text on a colored background is a shade of that background's hue, not gray.
- Avoid `#000` on `#fff` for large areas. Use near-black (around `#111` to `#1a1a1a`, tinted) and off-white.
- Keep one hue per meaning across the whole product. If blue means "link", it doesn't also mean "info".
- Charts get their own categorical palette, checked for color blindness. Don't reuse the accent for every series.

## 4. Surfaces, borders, radii and shadows

- **Order of separation:** space first, then a divider, then a background tint, and a card last.
- Use one radius scale, for example 6 / 10 / 16, and a full radius only for pills and avatars. Mixing 8, 12, 14 and 20 at random looks generated.
- **Concentric radii:** an inner element's radius = outer radius − padding. A 16px card with 8px padding holds an 8px-radius child.
- Pick border or shadow for an element, not both at full strength.
- Shadows: subtle and layered, a tight one for contact and a soft one for depth, at low opacity, tinted toward the background hue. Example: `0 1px 2px rgb(0 0 0 / .06), 0 4px 12px rgb(0 0 0 / .06)`.
- Borders: 1px, low contrast, using `rgb(... / alpha)` so they adapt to any surface.
- Images on a background of the same tone get a 1px inner outline at low opacity (`outline: 1px solid rgb(0 0 0 / .08); outline-offset: -1px`).
- One elevation system: flat, raised (cards), floating (menus, popovers), overlay (modals). Each level has one shadow.

## 5. Alignment

- Use one grid. Every block's left edge lines up with something else.
- **Optical alignment over math.** A play triangle nudges right of center. Round shapes slightly overshoot square ones. Text in a button may need 1px more space on top.
- **Icons next to text center on the letters, not on the text's box.** `items-center` centers boxes. A font's box also keeps empty space below the baseline for tails like "y" and "g". Some fonts keep a lot, including many serifs such as Newsreader. So the letters sit high next to the icon, even with no tail letters in the text. Center the icon on the capitals. For text that starts lowercase, center it between the middle of the capitals and the middle of the lowercase letters. Fixes, best first:
  - `text-box: trim-both cap alphabetic` on the text trims its box to the capitals and the baseline, so `items-center` then works. Chrome and Safari support it. Where it isn't supported it does nothing, so check Firefox.
  - Otherwise nudge the text with an `em` value, such as `transform: translateY(0.1em)` or Tailwind `translate-y-[0.1em]`, so the nudge scales with the font size. Take the amount from the measurement, don't guess.
  - Icons inside running text: `vertical-align: -0.125em` or similar. `baseline` puts the icon's bottom on the baseline, so it sits high.
  - `shoot.mjs` measures every icon-and-text pair and saves 3x zoom sheets. Re-run it after the fix.
- Icon plus label buttons: a bit less padding on the icon side, so the whole thing looks centered.
- Numbers right-aligned in tables, with the same decimals. Text left-aligned. Headers align with their column's content.
- Baselines line up across columns that sit side by side.
- Inputs, buttons and selects in one row share one height.
- Check alignment on zoomed-in screenshots, not in the code or the inspector. Both report boxes, not the letters people see.

## 6. Icons

- One set (Lucide, Phosphor, Heroicons, Tabler or the project's own), one stroke width (1.5 or 2), one style (outline or filled, not both).
- Size icons to the text: about 1–1.25em, so a 16px icon next to 14–16px text.
- `currentColor`, so icons follow the text color and states.
- Icon-only buttons need `aria-label` and a tooltip.
- An icon must add clarity, like recognizable actions (search, close, settings) or scanning long lists. Decoration is a reason to remove it.

## 7. Interaction

- Every interactive element has hover, active, focus-visible and disabled states.
- Focus: a visible ring, 2px, offset 2px, in the accent color. Never `outline: none` without a replacement.
- Press feedback: `transform: scale(0.97)` on `:active`, about 100–160ms.
- Hit areas: at least 24×24px on desktop and 44×44px on touch. Extend with padding or a pseudo-element if the visual is smaller.
- Buttons with loading state keep their width. Show the spinner inside and keep the label or a verb like "Saving…".
- Don't show a spinner for actions under about 300ms. Use optimistic updates when success is likely, and roll back on failure.
- Hover effects don't shift layout. Bold-on-hover changes text width, so change color or underline instead.
- Clickable things look clickable. Links in body text are underlined (`text-underline-offset: 0.2em`). Nothing that isn't clickable has a hover effect.
- No hover-only controls on touch devices.
- Destructive actions ask for confirmation or offer undo. Undo is better.
- Forms: visible labels (placeholders are not labels), errors next to the field, `autocomplete` attributes, correct `type` and `inputmode`, input font at least 16px on iOS to stop zoom.
- Keyboard: Tab order follows the visual order. Esc closes overlays. Enter submits.

## 8. Motion

Motion answers the user. It shows feedback, where something came from, or what changed. It doesn't perform.

- **How often decides whether to animate.** Things used 100+ times a day (command palette, keyboard actions) get no animation. Hover and list navigation get very little. Modals, drawers and toasts get a standard transition. Rare moments, like first-run or a success, can be expressive.
- Durations: 100–150ms for micro feedback, 150–250ms for menus, tooltips and dropdowns, 250–400ms for modals, drawers and page transitions. Exits are faster than entrances.
- Easing: ease-out for things entering, ease-in-out for things moving on screen. Never ease-in for an entrance. A good ease-out: `cubic-bezier(0.23, 1, 0.32, 1)`.
- Animate `transform` and `opacity` only. Never `transition: all`. List the properties.
- Enter from `scale(0.95)` with `opacity: 0`, never from `scale(0)`.
- Popovers and menus scale from their trigger (`transform-origin` at the trigger), not from the center.
- Use transitions, not keyframes, for state changes, so they can be interrupted.
- Respect `@media (prefers-reduced-motion: reduce)`. Replace movement with a short fade or nothing.
- Skeletons: a slow shimmer or a static block. No fast pulse.

## 9. Images and media

- Show the real product, real output or real photography. A screenshot beats an illustration of a screenshot.
- Keep a consistent aspect ratio per context. Use `object-fit: cover` and set the focal point so faces aren't cropped.
- Set `width` and `height` (or `aspect-ratio`) so the layout doesn't shift while loading.
- Alt text that says what the image shows, or `alt=""` for pure decoration.
- Product screenshots sit flat or with one subtle shadow. No tilted 3D mockups or gradient frames by reflex.

## 10. Numbers and data

- Tabular numbers, right-aligned, with the same decimals per column, thousands separators and units.
- Deltas state their comparison: "+12% vs last week".
- Relative times ("4m ago") with the full date on hover.
- Real-looking values: 1,326, not 1,234. 98.2%, not 99.9%.
- Charts: label the series directly instead of a legend where possible. Muted gridlines. One highlight color for the series that matters.
- Tables: sticky header, enough row height to scan (40–48px), zebra or hover tint but not both, and actions at the row's end.

## 11. Responsive

- Check 390, 768 and 1440 wide, and 1920 for wide screens. Content has a max width, so a 1920 screen doesn't stretch it.
- No horizontal scroll at any width.
- Type steps down on small screens with `clamp()`. Display text shouldn't wrap one word per line.
- Navigation collapses on purpose, into a menu or a tab bar, not into an overflowing row.
- Wide tables go into a horizontal scroll container, or turn into stacked rows.
- Use `100dvh`, not `100vh`, on mobile. Respect safe-area insets.
- Touch targets at least 44px, with at least 8px between them.

## 12. Dark mode

- Not an inversion. Start from a dark neutral (not `#000`) and make surfaces lighter as they rise.
- Shadows barely show on dark. Use borders or lighter surfaces for elevation.
- Lower the accent's saturation and raise its lightness a little, so it doesn't vibrate.
- Text is off-white, around 90–95% lightness. Secondary text around 65–70%.
- Set `color-scheme: dark` so native controls and scrollbars match. Set `<meta name="theme-color">` for both themes.
- Check images and logos on dark. Some need a light version.

## 13. Accessibility floor

Never waived.

- Body text contrast at least 4.5:1. UI boundaries and large text at least 3:1.
- Visible focus on every interactive element.
- Semantic HTML: buttons are `<button>`, links are `<a>`, headings go in order, and landmarks are present (`header`, `nav`, `main`, `footer`).
- Labels on every input. Errors tied to their field with `aria-describedby`.
- Color is never the only signal. Add a word or an icon.
- No `user-scalable=no` or `maximum-scale=1`.
- Reduced-motion support.

## 14. Finishing touches

Small items that make a build feel finished:

- A real `<title>` per page, a favicon, and Open Graph meta for shareable pages.
- `::selection` color that matches the brand.
- `scrollbar-gutter: stable` where content height changes, so the layout doesn't jump.
- Consistent gaps between icon and text everywhere (often 6 or 8px).
- Truncation with an ellipsis and the full text on hover or focus, never text overflowing its box.
- A 404 page and an error page in the same design.
- Smooth anchor scrolling with `scroll-margin-top` for sticky headers.
- Print styles for documents and receipts, if anyone will print them.
- Nothing visible says "TODO", "Lorem", "undefined", "NaN" or "[object Object]".
