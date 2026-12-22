# States

Generated UI designs one state: the happy one, with three tidy items. Real screens spend much of their life empty, loading, failing, or overfull. Designing those states is most of what makes an app feel finished.

## Contents

1. States every component needs
2. States every screen needs
3. Content stress cases
4. How to stress-test
5. Rules

---

## 1. States every component needs

For each interactive component:

- Default
- Hover (pointer devices only)
- Focus-visible
- Active / pressed
- Selected or checked, where it applies
- Disabled, with the reason nearby
- Loading, in place (a button keeps its width)
- Error, with the message next to the cause
- Read-only, where it applies

## 2. States every screen needs

- **First use:** nothing created yet. Explain what goes here and give one action to start.
- **No results:** a search or filter matched nothing. Show the query, and a way to clear it.
- **Cleared:** the user finished everything ("All caught up"). This is a reward, keep it short.
- **Loading, first time:** a skeleton shaped like the real content.
- **Loading, refresh:** keep the old content visible with a quiet indicator. Don't blank the screen.
- **Partial or sparse:** one item, or half the fields filled.
- **Dense:** 100+ rows, long lists, many tags. Check scroll, sticky headers and pagination.
- **Error, recoverable:** what happened, plus a retry or a fix.
- **Error, blocking:** permission denied, not found, or offline. Give a way out.
- **Success:** confirm the specific thing that happened.

## 3. Content stress cases

Put these into every design before calling it done:

- A very long name: "Bartholomew Featherstonehaugh-Montgomery" or a 60-character company name.
- A very long word with no spaces: "Donaudampfschifffahrtsgesellschaft". Check `overflow-wrap: anywhere` where needed.
- A one-character name, and a name with an emoji or accents (Zoë, Øyvind, José).
- 0, 1 and many: plurals ("1 file", "2 files"), and counts of 1,000+ or 1,000,000+.
- Big and negative numbers, many decimals, and different currencies.
- A missing image or avatar.
- Text in a longer language. German runs about 30% longer than English.
- Right-to-left text if the product will ship to those markets.
- Slow network: what shows during a 3-second load?
- Very wide (1920+) and very narrow (320) screens.

## 4. How to stress-test

1. Make a temporary page or story that renders the real component once per state, side by side, using the real component code.
2. Feed it the stress content from section 3.
3. Screenshot it (`node scripts/shoot.mjs`) at desktop and mobile widths.
4. Fix what breaks: truncation, wrapping, overflow, alignment, layout shift.
5. Delete the temporary page, or keep it as a Storybook story if the project uses one.

For a screen-level check, mock each state on its own artboard or route before changing app code. This is cheaper than finding gaps after launch.

## 5. Rules

- Skeletons match the final layout exactly, so nothing jumps when content arrives.
- Empty states take the same footprint as the full state. A faded preview of what will appear works well.
- Don't show a spinner for under about 300ms. Show it in place, not as a full-screen overlay.
- Keep the user's input after an error. Never clear a form because one field failed.
- Show errors next to the cause: field errors at the field, page errors at the top of the page.
- Optimistic updates when success is likely. Roll back clearly if it fails.
- A disabled control says why, nearby or in a tooltip.
- Offline: say so once, queue what you can, retry by itself.
- Truncate with an ellipsis, and show the full text on hover or focus. Never let text break out of its box.
