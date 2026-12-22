# AI design tells

A tell is a choice that shows the UI came from a model's defaults, not from a decision. Each entry says what it looks like, the fix, and when it's fine. "Fine when" matters. Every tell here is fine when this project has a real reason for it. It's a tell only when it shows up by reflex.

Use this list in two ways:

1. Before the subtract pass, read the groups that apply to what you built.
2. In a review, check each screenshot against every group.

## Contents

1. Color and surface
2. Type
3. Layout and structure
4. Chrome, badges and marks
5. Icons and imagery
6. Copy
7. Motion
8. Second-order slop ("tasteful AI")
9. Why models do this

---

## 1. Color and surface

- **Indigo or violet by default.** Primary buttons in `#6366f1`, `#4f46e5`, `#8b5cf6`, `#7c3aed`, Tailwind `indigo-500/600` or `violet-*`. Fix: tinted neutrals plus one accent picked for this brand. *Fine when:* purple is the brand.
- **Purple-to-blue or purple-to-pink gradients.** On the hero, buttons, headings or card borders, usually at 135°. Fix: a flat, confident color. *Fine when:* the gradient is the brand mark itself.
- **Gradient text.** A headline or big number filled with a gradient using `background-clip: text`. Fix: solid color. Let size and weight carry emphasis. *Fine when:* almost never in product UI.
- **Aurora blobs.** Large blurred colored circles floating behind the hero. Fix: remove them. If the area feels empty, the hierarchy or the content is the problem. *Fine when:* an art-directed page where the blob is the idea.
- **Glow.** Colored box-shadows, neon text-shadow, glowing borders, light beams. Fix: neutral, layered, low-opacity shadows, or none. *Fine when:* a game or a nightlife brand.
- **Glass everywhere.** `backdrop-filter: blur` on every card, often over a gradient. Fix: solid surfaces. Keep blur for one floating layer over moving content, like a sticky header over a scrolling page.
- **Dark by default.** Dark theme with neon accents because "dark looks premium". Fix: pick the theme for the use. Reading and forms usually suit light. Media and code tools often suit dark.
- **Pure black and pure white.** `#000` backgrounds with `#fff` text, which glares. Fix: near-black and off-white with a slight hue from the brand.
- **Gray text on color.** Gray text on a colored background looks washed out. Fix: use a lighter or darker shade of the background's own hue.
- **Pale gray body text.** It looks elegant and fails contrast. Fix: body text at least 4.5:1 against its background.
- **Rainbow badges.** Each plan, tag or category gets its own hue. Fix: plain text for static metadata. Color only for state, one hue per meaning.
- **Opacity soup.** `blue-500/10`, `/20`, `/30`, `/40` used as a palette. Fix: a planned tint scale in tokens.
- **Grain, noise or dither by reflex.** Fix: remove. *Fine when:* the brand is print, film or analog.

## 2. Type

- **No font decision.** Inter, Roboto, Arial or system for everything because it was the default. Fix: choose on purpose. A neutral sans is a good choice for product UI if you chose it. Marketing pages usually want more character in the display face.
- **The new reflex fonts.** Instrument Serif, Fraunces, Playfair, Cormorant, Space Grotesk, or JetBrains Mono for labels. These are now as recognizable as Inter. Fix: pick from the domain and references, not from "fonts that look designed".
- **The italic serif word.** A sans headline with one word in italic serif ("Designing intelligence with *taste*"). It's the 2025–26 signature tell. Fix: one family per headline. *Fine when:* the brand's identity really is built on it.
- **Too many sizes.** Seven to nine font sizes on one page, picked one at a time. Fix: at most 5–6 sizes from one scale.
- **Flat hierarchy.** Everything between 14 and 18px, so nothing leads. Fix: a clear jump between display, heading and body sizes. Use weight and color too.
- **Mono cosplay.** Mono fonts on nav, labels and buttons to look technical. Fix: mono only for code, IDs, keys and aligned data.
- **All caps tracked labels everywhere.** Fix: sentence case. Keep caps for one small, rare role, such as table headers.
- **Tight tracking on everything.** Negative letter-spacing on body and small text. Fix: tighten only display sizes (about −0.01 to −0.03em). Leave body at 0.
- **Periods on headlines.** "Ship faster." "Built for teams." on every heading. Fix: no period on headings and labels. *Fine when:* one deliberate statement.
- **Bad wrapping.** Orphans in headlines and ragged two-word last lines. Fix: `text-wrap: balance` on headings and `text-wrap: pretty` on paragraphs.
- **Centered everything.** Long paragraphs and lists centered. Fix: left-align anything longer than two lines.
- **Lines too long.** Body text stretched across 1200px. Fix: limit to 55–75 characters (`max-width: 65ch`).

## 3. Layout and structure

- **The hero formula.** Eyebrow pill ("✨ New: ..."), huge centered headline, gray subline, primary and ghost buttons, logo row, and a screenshot in a gradient frame. Fix: start from the product's real hook. Show the product itself. Try a left-aligned or asymmetric layout. Use one action.
- **Three identical cards.** Icon in a tinted square, title, two lines of text, repeated three times. The same happens with 4 KPI tiles, 3 pricing tiers and 3 steps. Fix: vary the scale by importance. Use one large item with smaller ones, or a single list with rows. *Fine when:* the items really are peers the user compares, like pricing tiers.
- **Bento by reflex.** A bento grid with stretched tiles, empty bands and a small visual stuck at the bottom. Fix: use a grid only when the content has different sizes that fit it.
- **Invented stat strip.** "10k+ users · 99.9% uptime · 24/7 support". Fix: real numbers with a source, or nothing.
- **Card soup.** Everything boxed. Cards inside cards. Every form field in its own card. Fix: separate with space, then a divider, then a tint. A card only for an object the user can act on as a unit.
- **Same section rhythm.** Every section is heading, subtext, grid, with the same padding and alignment. Fix: let content decide the shape. Change density, width and alignment between sections.
- **Two primary actions.** Two buttons of equal weight. Fix: one primary. The other is secondary or a link.
- **Summary above the work.** In apps, KPI tiles push the real table or list below the fold. Fix: the thing that needs action comes first. Summaries go small and in context.
- **Everything the same width.** Symmetry everywhere, no tension. Fix: use asymmetry where it helps, such as a wide main column and a narrow side column.
- **Dividers everywhere.** A hairline between every row, section and group. Fix: space does most of that work.
- **Edge-to-edge inputs.** Inputs stretched to the full width of a dialog whatever they hold. Fix: size inputs to their expected content (a ZIP code field is short).

## 4. Chrome, badges and marks

- **Eyebrows above every heading.** `01 — FEATURES`, `// SYSTEM STATUS`, `HOW IT WORKS` in small tracked caps or mono. Fix: the heading alone. *Fine when:* one kicker carries information the heading doesn't, like a date on an article.
- **Section numbering.** "01 / 02 / 03" on sections that aren't a sequence. Fix: remove. *Fine when:* real steps in order.
- **Fake telemetry.** Pulsing green dots and LIVE, ACTIVE, SYNCED, VERIFIED or SYSTEM READY pills on static things. Fix: badges only for exceptional or changing state, like "Disconnected" or "Syncing 3 items". Animate only for a process that is really running.
- **Dots as language.** "·" between metadata, colored status dots with no word. Fix: a word ("Failed"), commas, or aligned columns. If a dot stays, a text label sits next to it.
- **Bare deltas.** "↑ 12%" in green with no period. Fix: "+12% vs last week" next to the value it qualifies. Use red only for real problems.
- **Pills on everything.** New, Beta, Pro, v2.0 on many items. Fix: one pill, only for state that changes or a real limit.
- **Accent stripes.** A 3–4px colored left border on cards, alerts, quotes or list items. A thin colored top line on cards. Fix: show selection with fill or weight, and status with a word or an icon plus a word. *Fine when:* a line that shows a real sequence, like a timeline connector.
- **Fingernail tabs.** Colored notches or pill tabs sticking out of card edges. Fix: remove.
- **Terminal furniture.** Fake code windows with traffic-light dots, ASCII art, coordinates, serial numbers, crosshairs, blueprint grids. Fix: remove unless the product is a terminal tool and the element shows real output.
- **Steppers by reflex.** Circles 1-2-3 joined by lines for a flow that isn't linear. Fix: "Step 2 of 4" text, or real tabs.

## 5. Icons and imagery

- **Emoji as icons.** 🚀 ✨ 💡 🔥 ✅ in headings, nav, buttons and bullets. Fix: no emoji in UI controls or headings. Use a real icon set where an icon adds clarity.
- **Icon tiles.** An icon in a tinted rounded square or ringed circle on every feature and KPI. A check circle on every bullet. Fix: an inline icon at text size, or no icon. Better: show the real object (a product fragment, real data, a screenshot).
- **Sparkles for AI.** ✨ or a sparkle icon on everything AI. Fix: name what it does ("Summarize", "Draft reply").
- **Mixed icon sets.** Different stroke widths, filled and outline mixed, icons sitting off the text baseline. Fix: one set, one stroke width, `currentColor`, sized to 1–1.25em of the text next to it.
- **Abstract art instead of the product.** 3D blobs, isometric illustrations and stock gradients where a screenshot should be. Fix: show the product, real output, or a real photo.
- **Placeholder people.** "JD" avatars, gray boxes, broken images, the same face repeated. Fix: realistic, varied sample people, or initials from real-looking names.

## 6. Copy

Details in `copy.md`.

- **Hype words.** Elevate, supercharge, unleash, unlock, seamless, effortless, empower, transform, revolutionize, cutting-edge, next-gen, robust, delve. Fix: say what it does, for whom, with a concrete noun and a number.
- **Template rhythm.** "It's not just X, it's Y." Rule-of-three taglines ("Fast. Simple. Powerful."). Lots of em dashes. Fix: plain sentences.
- **Context leakage.** The UI explains its stack or the brief: "Built with Next.js", "All processed locally in your browser" (on an internal tool), "Real services, no mocks", "One campus. One app." Fix: delete anything the user didn't come for. *Fine when:* it's the selling point, like local processing for a privacy tool.
- **Database words as labels.** "Save 3 contacts as known people" because the field is `relation: known`. "Your upload is in the queue" is the server's state, not the user's. Fix: the user's words for the user's goal.
- **Fake specificity.** "Trusted by 10,000+ teams", invented testimonials, Jane Doe, Acme, Globex, "Welcome back, User 👋". Fix: real data, or realistic sample data labelled as sample.
- **Subtitle stacks.** Title, subtitle, description and helper text all saying the same thing. Fix: one heading and at most one line that adds information.
- **Buttons that don't say what happens.** "Submit", "Get started" everywhere, "Learn more", or a disabled button labelled with an instruction ("Select items to import"). Fix: verb plus object ("Create invoice"). Disabled buttons keep their label, with the reason nearby.
- **Title Case Everywhere.** Fix: sentence case.

## 7. Motion

- **Fade-up on everything.** Every section slides up and fades in on scroll, often staggered. Fix: no entrance animation on content by default. Content is visible with no JavaScript.
- **Content hidden until scrolled.** Sections start at `opacity: 0` and wait for an observer. They break screenshots, print, search and slow devices. Fix: remove, or make the visible state the default.
- **Bounce and spring by reflex.** Elastic easing on UI. Fix: ease-out curves. Springs only for drag and gestures.
- **Hover lift on every card.** `translateY(-4px)` plus a bigger shadow on hover, even for cards you can't click. Fix: hover effects only on clickable things, and subtle (a background or border shift).
- **Gimmicks.** Infinite logo marquees, typewriter headlines, animated gradient borders, cursor followers, parallax with no story, number counters ticking up. Fix: remove unless it tells the user something.
- **Wrong mechanics.** `scale(0)` entrances, `transition: all`, ease-in on things entering, durations over 300ms for UI, no `prefers-reduced-motion`. Fix: see `craft.md` § Motion.

## 8. Second-order slop ("tasteful AI")

The counter-trend to purple slop has become its own average. Watch for these when you're trying to look designed.

- **Cream editorial.** Oatmeal or cream background (`#FBF9F5`, `#F5F1EA`), a high-contrast serif, terracotta, clay or sage accents, mono labels, index numbers, grain. Fine for a bookshop or a magazine. Wrong for an inventory tracker.
- **Linear clone.** Near-black, thin gray borders, a purple-blue glow and tiny gray text, used for any product.
- **Brutalist cosplay.** Huge type, thick black borders, offset hard shadows, used because "bold" was asked for.
- **Collage art direction.** Torn paper, classical statues, cut-out photos, floating geometry. It's the image-model default for "creative".

Fix for all four: start from the domain, the users and two or three real references in the same category. See `direction.md`.

## 9. Why models do this

Knowing the cause helps you catch new tells that aren't on this list.

1. **The statistical mean.** With no constraints, each choice goes to the most common option in the training data: purple, rounded cards, Inter, three columns.
2. **Rewarded flourish.** Quick raters reward output that looks high-effort at a glance. Badges, glows and slogans look like effort. Restraint looks like nothing.
3. **Context leakage.** The model can't separate instructions given to it from what the user needs to read. So the brief ends up on the screen.
4. **Filling every slot.** Templates have a slot for eyebrow, title, subtitle, icon and CTA, so every slot gets filled.

If you notice a pattern you've used on the last three unrelated projects, treat it as a tell.
