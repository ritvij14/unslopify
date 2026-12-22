# Direction

Slop happens when nothing decided the look, so the model's average decided it. A direction is a few written decisions made before any code. It takes minutes and changes everything after it.

## Contents

1. When to write one
2. The direction, in seven lines
3. Match the domain
4. Convention vs identity
5. References
6. DESIGN.md
7. Words that get better results
8. Image-first workflow
9. Progressive disclosure

---

## 1. When to write one

- A new product, page or artifact with no design system: always.
- An existing product: read its system instead. Write a direction only for a new surface that the system doesn't cover, and keep it consistent with the system.
- The user gave a reference ("like Linear", a screenshot, a URL): extract the direction from it first.

## 2. The direction, in seven lines

Write these into `DESIGN.md` (template in `assets/DESIGN.template.md`). Show them to the user before building if the project is new and the stakes are real.

1. **Who and what:** the user, and the one job of this product or screen.
2. **Feel:** three adjectives, plus one thing it must not feel like. Example: "calm, exact, quick, not playful".
3. **References:** two or three real products or sites, each with what to take from it. "Stripe Docs: the type scale and code blocks. Linear: the density of lists."
4. **Type:** the font for display and the font for text, with the scale and the reason.
5. **Color:** the neutrals, the one accent, and exactly where the accent appears.
6. **Signature:** one memorable detail that belongs to this brand. For example a distinctive heading face, a specific illustration style, a custom cursor in a drawing tool, or a sound. Only one.
7. **Bans:** the tells most likely for this project, written down so they don't creep in.

## 3. Match the domain

The look should come from the field and its users, not from "modern website".

- **Finance, health, legal:** trust and clarity. Calm color, strong contrast, tabular numbers, plain words, few effects.
- **Developer tools:** density, keyboard-first, fast. Mono for code only. Dark is optional, not required.
- **Enterprise and back-office:** information density, tables, filters and bulk actions. Calm, compact, consistent.
- **Consumer apps:** warmth and clarity. Bigger touch targets, friendly but plain copy, one personality element.
- **Editorial, publishing, culture:** type-led. A serif or a distinctive face can be right here.
- **Creative and agency sites:** this is where bold art direction fits. Make it purposeful, not random.
- **Kids, games, entertainment:** color and motion can be the point.

If the result would look the same for a bank and a bakery, there's no direction yet.

## 4. Convention vs identity

Aim for 80–90% convention and 10–20% identity, with full effort on the experience.

- **Keep conventional:** navigation placement, form patterns, standard controls, how sidebars, tables, menus and dialogs behave, and where people expect the primary action. People bring habits from every app they've used. Breaking them costs them effort.
- **Put identity in:** type, color, tone of voice, illustration or photo style, motion character, and the one signature detail.
- **Win on:** better defaults, fewer steps, clearer states, faster feedback. That's where people feel the difference.

A distinctive product is one that works better and has a clear voice. It is not one with unusual buttons.

## 5. References

Good references beat good adjectives.

- Use real products in the same category. Mobbin for app screens and flows, Refero Styles and similar libraries for whole design systems, a product's own site for marketing pages.
- Take structure, proportion, density, type scale and how they treat states. Don't copy a brand's logo, colors or illustrations.
- If the user names a site they like, extract it as tokens: colors, type, spacing, radii and component styles. Write it into DESIGN.md, then build from it.
- Look at two or three references, not twenty. Note one thing to take from each.
- Dribbble and concept shots show visuals without real content or states. Use them for mood only.

## 6. DESIGN.md

A `DESIGN.md` at the project root makes the direction persist across sessions and agents. It holds:

- The seven direction lines.
- Tokens: colors (with roles), type scale, spacing scale, radii, shadows, motion durations and easing.
- Component notes: buttons, inputs, cards, tables, and how each state looks.
- Do and don't: the project's bans and exceptions.
- A log of corrections. When the user corrects a design choice, add it as a rule ("No icons in section headings", "Primary buttons are never full width on desktop"). Future work follows it.

Read it before every UI task. Update it when a decision changes.

## 7. Words that get better results

Vague requests get the average. Precise design words get specific results. Use them when you prompt an image model, brief a subagent, or plan your own build.

| Vague | Precise |
| --- | --- |
| make it look clean | one clear hierarchy: one headline, one primary button, everything else quieter |
| make it modern | double the whitespace between sections and let it breathe |
| fix the spacing | 8-point grid: every margin and padding is a multiple of 8 |
| make the text look better | a type scale with a 1.25 ratio and at most 5 sizes |
| make it colorful | neutral grays plus one accent color, used only for actions |
| make the gray text subtle | body text passes WCAG AA, at least 4.5:1 |
| center the play icon | align it optically, not mathematically |
| build the dashboard | design the empty state too: what goes here, plus one action to start |
| add a loading spinner | skeleton screens shaped like the real content |
| add animations | one micro-interaction: 150ms ease-out when a button is pressed |
| make the buttons nicer | clear affordance: filled, rounded, with a pressed state |
| make it stand out | restraint: remove one effect from every component |
| make it simpler | progressive disclosure: show only what's needed now, the rest on demand |

Other useful words: visual weight, proximity, alignment, rhythm, density, contrast, affordance, feedback, information scent, focal point, negative space, typographic color, measure.

## 8. Image-first workflow

For marketing pages and anything art-directed, a picture of the design is cheaper to iterate than code.

1. Write the direction.
2. Ask an image model for a mockup of each key section separately, one image per section. Give it the direction, the real copy, the layout ("text left, product screenshot right, 60/40"), and the bans ("no gradient blobs, no eyebrow labels, no italic serif accents").
3. Pick the strongest. Note what makes it work.
4. Build in code to match it, using tokens.
5. Screenshot the build and compare it with the mockup side by side.

Image models have their own defaults, such as collage art, statues, cream paper and giant italic serifs. Apply the same bans to the prompt.

## 9. Progressive disclosure

Show what's needed now. Reveal the rest when the user asks or needs it.

- The default view covers the common case. Advanced settings go behind "More options" or a separate tab.
- Defaults are chosen well, so most people never open the advanced parts.
- Long forms are split into steps only when the steps are real. Otherwise use one form with clear sections.
- Tables show the key columns. Details open in a side panel or a row expansion.
- Onboarding teaches one thing at a time, at the moment it's needed.

It's the single most useful word to put in a UI prompt.
