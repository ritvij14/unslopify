# Unslopify rules (short version)

Paste this into `AGENTS.md`, `CLAUDE.md`, `.cursor/rules/unslopify.mdc`, `.github/copilot-instructions.md` or any agent's instructions file. It's the always-on core of the unslopify skill, for agents that don't load skills.

## UI work: make it look designed, not generated

**Test for every element:** does it help the user understand what this is, where they are, or what to do next? If not, cut it. Aim for 80–90% familiar conventions and 10–20% identity.

**Before building:** name the user, the screen's one job and its one primary action. Use real or realistic content (no lorem ipsum, Jane Doe, Acme or invented stats). Follow the project's DESIGN.md and tokens. If there are none, set a spacing scale (4px base), a type scale (5–6 sizes), tinted neutrals with one accent, and one radius scale. Then use only those values.

**Hierarchy:** one thing leads per screen and there is one primary button. Use progressive disclosure: show what's needed now, the rest on demand. Group with space before borders. Vary size by importance.

**Don't, unless this project has a stated reason:**
- Indigo or violet defaults, purple gradients, gradient text, aurora blobs, glow shadows, glass on everything.
- An italic serif word inside a sans headline. Mono for non-code. All-caps tracked eyebrows above headings. "01 —" section numbers.
- The hero formula (eyebrow pill, centered headline, two buttons, logo row). Three identical icon cards. Card inside card. Bento by reflex.
- Pulsing dots and Live, Active or Verified badges on static things. Colored left-border stripes.
- Emoji as icons. ✨ for AI. Icons in tinted squares on every card.
- Hype words (elevate, supercharge, unleash, seamless, empower). "It's not just X, it's Y." Stack or prompt details shown to users. Fake social proof.
- Fade-up on every section, content hidden until scrolled, bounce easing, hover lift on everything, `transition: all`.
- The over-correction: cream paper, an editorial serif, terracotta and grain on a product that isn't editorial.

**Always:**
- Body contrast at least 4.5:1, visible focus rings, 44px touch targets, no horizontal scroll at 390px, labels on inputs, alt on images.
- Design the states: empty, loading (skeletons), error, success, disabled, long text, many items.
- Buttons say verb plus object ("Create invoice"). Errors say what happened and how to fix it.
- Motion: 150–250ms, ease-out, transform and opacity only, respects `prefers-reduced-motion`.
- Tabular numbers in tables. `text-wrap: balance` on headings. Concentric radii.

**Before calling UI done:** render it and look at screenshots at 1440, 768 and 390 wide. Do a squint test: the 1st, 2nd and 3rd things you notice should be the most important. Zoom in on every icon that sits next to text (logo, buttons, badges, search fields). It should be centered on the capitals, not on the text's box, which `items-center` and the inspector both report as centered. Then do a subtract pass, a states pass and a copy pass.
