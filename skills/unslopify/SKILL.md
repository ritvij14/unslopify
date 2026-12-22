---
name: unslopify
description: Make AI-built interfaces look designed, not generated. Use whenever you build, restyle, polish or review any UI, including web pages, landing pages, dashboards, app screens, components, HTML artifacts, emails, slides, and prompts for image models that mock up UI. Also use when someone says a design looks generic, AI-made, sloppy, cheap, templated or "vibe-coded", or asks to unslop, unslopify, clean up, refine or add polish. Gives a build-then-subtract workflow, a catalogue of AI design tells with fixes, a craft checklist (hierarchy, spacing, type, color, alignment, states, motion, copy), a static slop scanner and a render checker that takes screenshots at three widths.
---

# Unslopify

AI-made UI looks AI-made for two reasons. It takes the most likely default for every choice. And it adds things so the result looks like high effort.

Un-slopifying is the reverse. Make each choice on purpose, for this product and this user. Then take things away until every element earns its place.

**The test for every element:** does it help the user understand what this is, where they are, or what to do next? If not, cut it. If a choice only shows that you know how to make it, cut it.

**Don't swing to weird.** Aim for 80–90% familiar conventions and 10–20% identity. Identity lives in type, color, tone, motion and one signature detail. The rest of the effort goes into how the product works. Unusual is not the same as good.

## Pick the mode

- **Build:** new UI. Run every step below.
- **Unslop:** existing UI that looks generated. Start at step 4, then fix. Keep the project's design system and change as little as fixes the problem.
- **Review:** report only, no edits. Follow `references/review.md`.

## Workflow

### 1. Ground it before any code

- Name the user, the one job of this screen, and its one primary action.
- Get the real content: real names, numbers, copy and images. If there is none, write realistic sample data for this domain. Never use lorem ipsum, Jane Doe, Acme, "Feature 1" or invented stats.
- Read what exists: `DESIGN.md`, tokens, Tailwind config, theme files, the component library. Follow them.
- No design system and building new? Write a short direction first with `assets/DESIGN.template.md`. Read `references/direction.md` for how.

### 2. Set tokens, then build only with tokens

Define these before the first component: a spacing scale, a type scale, colors, radii, shadows and motion. Put them in CSS variables or the theme config. Then use only those values. Most "messy" AI UI is one-off values (13px here, 17px there, a ninth font size).

Starting points if the project has none:

- Spacing on a 4px base: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- Type: at most 5–6 sizes from one ratio (1.2–1.333). Body 16px on the web, 14px in dense apps. Two or three weights.
- Color: tinted neutrals, one accent for actions and selection, semantic colors only for meaning.
- Radii: one small scale, for example 6, 10, 16. Nested radius = outer radius − padding.

### 3. Build with hierarchy

- One thing leads per screen. One primary button. Everything else is quieter.
- Show what's needed now. Put the rest behind progressive disclosure: tabs, "More options", details on demand.
- Group by space first. Space inside a group is smaller than space between groups. Reach for a border or a card only when space isn't enough.
- Vary size by importance. Equal boxes in a row say "these are equal", which is rarely true.

### 4. Look at it

You can't judge a design from its code. Render it and look at the pixels.

```bash
node scripts/shoot.mjs <url-or-html-file> --out .unslop/shots
```

This saves screenshots at 1440, 768 and 390 wide, plus `report.json` with measured problems. These include horizontal overflow, tiny text, low contrast, small tap targets, too many font sizes, images with no alt, and icons that sit off-center from the text next to them. It also saves zoom sheets (`*-align.png`): 3x close-ups of every icon next to text, with a red line at the icon's middle and a blue line at the letters' middle. Add `--dark` to also capture dark mode. If Playwright isn't available, use whatever browser or screenshot tool you have. Never skip this step.

Then open each screenshot:

- **Squint test:** shrink it or blur your eyes. Name what you see 1st, 2nd and 3rd. That order should match what matters.
- **Five-second test:** can you tell what it is, who it's for and what to do next?
- **Zoom check:** open every zoom sheet. A full-page screenshot shrinks a 20px logo so far that a 3px offset can't be seen. Look at the close-ups marked OK too, since the measurement can miss things.

### 5. Scan for tells

```bash
node scripts/slop-scan.mjs <src-dir-or-files>
```

It flags common tells in HTML, CSS, JSX, TSX, Vue and Svelte. Examples are indigo defaults, gradient text, side-stripe borders, pulsing badges, emoji icons, hype words, eyebrow labels, `transition: all`, placeholder names and off-grid spacing. It is a smoke alarm, not a judge. A flagged item with a real reason can stay. Then read `references/tells.md` for the tells a regex can't see.

### 6. Subtract

Go element by element and ask the test question. Typical cuts:

- Eyebrow labels above headings, section numbers, decorative badges, "Live" dots.
- Icons that repeat their label, emoji, icon tiles on every card.
- Subtitles that restate the title, helper text that restates the label.
- Gradients, glows, blur, grain, and borders that don't mark state or grouping.
- One effect from every component: if a card has a border, a shadow and a tint, keep one.

### 7. Detail pass

Work through `references/craft.md`. This is where "fine" becomes "designed": optical alignment, concentric radii, tabular numbers, balanced headline wrapping, focus rings, hit areas, real punctuation, and the motion values.

### 8. States pass

Every app screen and component needs its states: empty, loading, error, success, disabled, long content, and many items. See `references/states.md`. Generated UI usually designs only the happy, half-full state.

### 9. Copy pass

Read every string as the user. Remove context leakage, hype and filler. See `references/copy.md`. Do this for every screen, even when copy wasn't the task.

### 10. Re-render and report

Run `shoot.mjs` again and compare before and after. Report what changed and why, in a few lines. List anything left that needs the user's input, such as real content, brand colors or photos.

## Defaults to override

These are the choices models make by reflex. Each one is fine only when a reason in this project calls for it.

- **Color:** no indigo or violet primary (`#6366f1`, `#8b5cf6`, `#7c3aed`, `#4f46e5`) without a brand reason. No purple-to-blue or purple-to-pink gradients. No gradient text. No blurred color blobs behind the hero. No colored glow shadows. Use flat, confident color.
- **Type:** pick fonts on purpose. Inter, Geist or system fonts are fine for product UI when chosen. Don't add the reflexive italic serif word inside a sans headline. Don't use mono for anything that isn't code or data. Don't use all-caps tracked labels everywhere.
- **Layout:** skip the hero formula: eyebrow pill, centered headline, subline, two buttons, logo row, screenshot in a gradient frame. Skip three identical feature cards with icons in tinted squares, and bento grids by reflex. Don't put a card in a card. Don't make every section the same shape.
- **Marks:** no colored left-border stripes on cards or alerts. No pulsing dots or "Live", "Active" or "Verified" pills on things that don't change. No "01 —" or "// SYSTEM" eyebrows. No "·" status dots without a word.
- **Icons:** no emoji as icons. No ✨ for "AI". Use one icon set at one stroke width, sized to the text.
- **Copy:** no "Elevate, Supercharge, Unleash, Seamless, Empower". No "It's not just X, it's Y". No stack or prompt details shown to users. No invented social proof.
- **Motion:** no fade-up on every section and no content hidden until scrolled. No bounce. No hover lift on every card. UI transitions take 150–250ms, ease-out, transform and opacity only, and respect `prefers-reduced-motion`.
- **Floor (never waived):** body text contrast at least 4.5:1, visible focus states, tap targets at least 44px on touch, no horizontal scroll at 390px, labels on inputs, alt text on images.

## Gotchas

These are where agents fail most, even with this skill loaded.

1. **Judging from code.** You will believe the page looks fine because the code reads fine. Render it and look at the screenshots, every time.
2. **Over-correcting into the second default.** You'll drop the purple SaaS look and reach for cream paper, an editorial serif, terracotta, mono labels and grain. That is now just as recognizable. Match the look to the domain instead. An inventory tool shouldn't look like a bookshop.
3. **Polish means adding.** When asked to "polish", you'll add effects. Polish is mostly removal plus details: alignment, spacing, states, copy.
4. **Prompt leakage.** Words from the request end up in the UI ("100% client-side", "One campus. One app.", "Built with React"). Users see their task, not your brief.
5. **Restyling everything.** In an existing product you'll be tempted to "improve" unrelated screens. Keep the blast radius to what was asked. Fix the tell, keep the system.
6. **The empty and long cases.** You'll design the screen with 3 tidy items. Real data has 0 items, 400 items, and a 60-character name.
7. **Mobile last.** Check 390px. Generated layouts often overflow, keep desktop padding, or shrink text below 12px.
8. **Animated reveals hide content.** Scroll-triggered fade-ins leave sections invisible in screenshots, print and on slow devices. Content must be visible without JavaScript animation.
9. **Dark mode as inversion.** Pure `#000` with pure `#fff` text, invisible shadows and oversaturated accents. Dark surfaces get lighter as they rise. Accents lose some saturation.
10. **Weird for its own sake.** Breaking conventions people rely on (navigation placement, form patterns, standard controls) costs usability. Put identity in the 10–20%, not in the controls.
11. **Centered in code isn't centered to the eye.** `items-center` and the browser inspector both center boxes, not letters. A font's box keeps empty space below the letters for tails like "y", so the letters can sit 2–4px high next to an icon. The code and the inspector will both say it's fine. Trust the zoom sheets, and fix what `shoot.mjs` flags (see `references/craft.md`, Alignment).

## Files

Paths are relative to this skill's folder. When you run a script from a project, use the skill's full path, for example `node <skill-dir>/scripts/slop-scan.mjs src`. Read the references when the step calls for them, not all at once.

- `references/tells.md`: the full catalogue of AI design tells, with "looks like, fix, fine when". Read before the subtract pass and in every review.
- `references/craft.md`: detail rules with numbers for spacing, type, color, surfaces, alignment, icons, interaction, motion, data, responsive and finishing touches.
- `references/copy.md`: UI writing rules, a list of hype words, sample-data rules, and how to write empty, error and success messages.
- `references/direction.md`: choosing a direction, references, matching the domain, DESIGN.md, words for prompting image models and subagents.
- `references/states.md`: every state to design and how to stress-test a component.
- `references/review.md`: the review procedure, a fresh-eyes reviewer prompt and the report format.
- `scripts/slop-scan.mjs`: static scanner. Run `node scripts/slop-scan.mjs --help`.
- `scripts/shoot.mjs`: screenshots, render checks and icon-alignment zoom sheets. Needs Playwright (`npm i -D playwright` and `npx playwright install chromium` if missing).
- `assets/DESIGN.template.md`: template for a project's design direction.
