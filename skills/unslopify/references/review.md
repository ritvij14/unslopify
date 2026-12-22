# Review

How to audit a UI for slop and report it. Use this in review mode, and at the end of every build.

## Contents

1. Procedure
2. What to look for in a screenshot
3. Fresh-eyes reviewer
4. Report format
5. Fixing after a review

---

## 1. Procedure

1. **Render.** `node scripts/shoot.mjs <url-or-file> --out .unslop/shots`. Add `--dark` if the product has a dark theme. Pass every page or route that matters.
2. **Read the render report.** `report.json` lists measured problems per width. Fix every "floor" item: overflow, contrast, tiny text, small tap targets, missing alt, missing labels.
3. **Scan the code.** `node scripts/slop-scan.mjs <src>`. Treat each finding as a question, not a verdict.
4. **Look at each screenshot.** Full size first, then shrunk to a thumbnail. Use the checks in section 2.
5. **Check alignment up close.** Open every `*-align.png` zoom sheet. Fix the flagged pairs, and look at the ones marked OK too. Full-page screenshots hide offsets of 1–4px. For alignment the script doesn't measure, crop the screenshot around it and zoom in yourself. That covers table columns, baselines across side-by-side blocks, and text inside custom controls.
6. **Walk the tells.** Go through `tells.md` group by group against the screenshots.
7. **Walk the details.** Spot-check `craft.md` sections 1–8 on the main screen.
8. **Check the states.** Are empty, loading and error designed? See `states.md`.
9. **Read the copy.** Every string, as the user. See `copy.md`.
10. **Report** in the format in section 4.

## 2. What to look for in a screenshot

- **Squint test:** blur or shrink it. Name the 1st, 2nd and 3rd thing you see. Does that order match what matters?
- **Five-second test:** what is it, who is it for, what do I do next?
- **Count:** how many font sizes, colors, radii, shadow styles and icon styles can you see? More than about 5 sizes or 2–3 accent uses is a smell.
- **Edges:** do left edges line up? Are gaps between groups bigger than gaps inside them?
- **Icons next to text:** is each icon centered on the capitals, not on the text's box? Judge this from the zoom sheets. In a full-page screenshot it's too small to see.
- **Weight:** is there exactly one primary action? Does anything compete with it?
- **Decoration:** point at each decorative element and say what it does for the user. If you can't, it goes.
- **The swap test:** if you replaced the logo and the name with another company's, would it still look right? If yes, there is no direction.
- **The "seen it" test:** would this be at home in a list of AI-generated landing pages? Which elements make it so?
- **Mobile:** at 390px, is anything clipped, overflowing, tiny or too tight to tap?

## 3. Fresh-eyes reviewer

The agent that built a design is blind to its own leaked context and its own defaults. If your harness can start a subagent or a separate session, have one review the screenshots only, with no code and no original prompt. Give it this brief:

```
You are a senior product designer reviewing screenshots of a UI. You have not seen the code or the brief.
Files: <list of screenshot paths, with width for each, plus the *-align.png zoom sheets>.
Product: <one sentence: who it is for and what it does>.

1. In one sentence each: what do you see first, second and third? What is the primary action?
2. List every element that looks AI-generated or templated, and why.
   Check: default purple/indigo, gradients, gradient text, glow, glass, eyebrow labels, section numbers,
   badges and pulsing dots, emoji or icon tiles, identical card rows, the hero formula, hype copy,
   copy that explains how it was built, placeholder people or invented stats, card-in-card,
   accent stripes, too many font sizes, the cream-serif-terracotta look.
3. List craft problems: alignment, spacing rhythm, hierarchy, contrast, type, states, mobile layout.
   For alignment, use the zoom sheets: is each icon centered on the letters next to it?
   Judge where things sit, not only what they mean.
4. Give the 10 most important fixes, most important first. For each: where (screen, width, element),
   what is wrong, the smallest fix.
Be blunt and specific. Don't praise. Don't suggest adding decoration.
```

If no subagent is available, do the review yourself in a separate pass. Look only at the screenshots, and pretend you didn't build it.

## 4. Report format

Lead with the verdict in one line, then a table. Keep it to the 10 findings that matter most. Mention that more exist if they do.

```
Verdict: reads as generated mainly because of the hero formula, indigo gradient and eyebrow labels.

| # | Where | Problem | Fix | Level |
|---|-------|---------|-----|-------|
| 1 | Home, 390px, pricing table | Overflows the screen by 48px | Stack the tiers on mobile | Floor |
| 2 | Home, all widths, hero | Gradient text on the headline | Solid ink color, size carries emphasis | Tell |
| 3 | Settings, form | Label-to-input gap equals field-to-field gap | 8px inside, 24px between fields | Craft |
```

Levels:

- **Floor:** broken or inaccessible. Overflow, contrast, focus, tap targets, missing labels, broken images, layout shift. Fix always.
- **Tell:** reads as AI-generated. Fix unless the project has a stated reason.
- **Craft:** a detail that separates good from great. Fix when in scope.

For each finding, quote the element (its text or selector) so it can be found.

## 5. Fixing after a review

- Fix in order: floor, then the loudest tells, then craft.
- Make the smallest change that removes the problem. Don't restyle the screen to fix one tell.
- Keep the project's design system. If a token itself is the problem (the brand accent is `#6366f1` by accident), say so and ask before changing it product-wide.
- Re-render after the fixes and compare before and after at the same widths.
- If the user corrects a choice, add the correction to `DESIGN.md` as a rule so it doesn't come back.
