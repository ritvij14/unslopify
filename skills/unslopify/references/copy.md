# UI copy

Words are part of the interface. They tell people what something is and what will happen. Generated UI fills every slot with confident filler. Good UI says less, more exactly.

## Contents

1. Audit every string as the user
2. Context leakage
3. Hype and template rhythm
4. Headlines
5. Buttons and labels
6. Empty, error, success and loading messages
7. Sample data
8. Punctuation and case
9. Before and after

---

## 1. Audit every string as the user

For every piece of text ask:

1. Does the user need this to understand, decide or act?
2. Is it in the user's words, not the system's?
3. Does another element already say it?

If the answer to 1 is no, or to 3 is yes, delete it.

## 2. Context leakage

The model can't tell its instructions apart from the user's needs, so the brief ends up on screen. Look for:

- The stack or the build: "Built with Next.js", "Powered by GPT", "Written in Rust", "Real-time WebSocket sync".
- How the work was asked for: "100% client-side processing" because the prompt said "do it client-side". "One campus. One app." straight from a client brief.
- The system's state instead of the person's: "Your upload is in the queue", "Not processed yet". Say what it means for them: "We'll email you when your report is ready."
- Data model words: "Save 3 contacts as known people" because the field is `relation: known`. "Entity", "record", "payload", "instance" in a consumer UI.
- Notes to the developer: "Demo data", "Mock", "TODO", "Placeholder".

Keep it only when it's the reason someone chooses the product. Local processing on a privacy tool is a selling point. On an internal utility it's noise.

## 3. Hype and template rhythm

Words that mark generated copy. Readers have learned to skip them:

> elevate, supercharge, unleash, unlock, empower, transform, transformative, revolutionize, reimagine, streamline, seamless, seamlessly, effortless, effortlessly, robust, cutting-edge, next-gen, next-generation, state-of-the-art, world-class, best-in-class, game-changer, delve, leverage, harness, synergy, blazing fast, lightning fast, magical, intuitive (as a claim), powerful (as a claim), take it to the next level, in today's fast-paced world, look no further, say goodbye to, unlock the power of, the future of

Patterns:

- "It's not just X, it's Y."
- Rule-of-three taglines: "Fast. Simple. Powerful."
- Em-dash rhythm in every sentence.
- Rhetorical questions as openers: "Tired of messy spreadsheets?"
- "Meet X", "Introducing X", "X, reimagined".
- Greetings with emoji: "Welcome back, Alex! ✨ Ready to crush today?"
- Seven slogans on a login screen.

Fix: say what it does, for whom, with a concrete noun and a number.

## 4. Headlines

- State what the product does, or the result the user gets. Not a mood.
- Concrete beats clever. "Nightly Postgres backups, restored in one click" beats "Peace of mind for your data".
- One headline and at most one supporting line. The supporting line adds a fact, like who it's for, the price, or the limit.
- App screens are titled by their content: "Invoices", "Open tasks". Not "Your Invoice Command Center".

## 5. Buttons and labels

- Buttons are a verb plus an object: "Create invoice", "Send 3 invites", "Delete project".
- One action keeps one name through the flow. A "Publish" button gives a "Published" toast.
- Avoid "Submit", "OK", "Click here", "Learn more" (say what they'll learn: "See pricing"), and "Get started" on everything.
- Disabled buttons keep their normal label. Put the reason nearby ("Add a title to publish"). Don't relabel the button with an instruction.
- Labels are short nouns in sentence case: "Email", "Billing address". No colon.
- No helper text that repeats the label. Use helper text only for format or a limit ("At least 12 characters").
- Name settings by what the user controls, not how it's built: "Notifications", not "Webhook config".

## 6. Empty, error, success and loading messages

**Empty:** what goes here, why it's empty, and one action.
> No invoices yet. Invoices you send will show up here. [Create invoice]

No results after a search is a different empty state:
> No customers match "harbr". [Clear search]

**Error:** what happened and how to fix it. Plain and specific. No apology, no blame, no bare error codes. Keep what the user typed.
> Card declined. Check the number or try another card.
> Couldn't save. You're offline. We'll retry when you reconnect.

**Success:** confirm the specific thing.
> Invoice #1042 sent to maya@harbourfreight.co

Small saves don't need a toast. A quiet "Saved" near the field is enough.

**Loading:** say what's happening only when it takes a while ("Importing 1,240 rows…"). Otherwise use a skeleton with no text.

## 7. Sample data

When there's no real content, write sample data that looks like the real thing. It decides whether a design looks real.

- Real-looking people with varied names: Maya Lind, Tomás Reyes, Aiko Mori, Kwame Mensah. Never John or Jane Doe, User, Test.
- Real-looking companies: Harbour Freight Co, Northwind Clinics, Quillpad. Never Acme, Globex, Initech, Nexus, Quantum, "Company Name".
- Plausible numbers: 1,326, $48,210, 98.2%, 14 seats. Never 1,234, 99.9%, 10,000+.
- Dates near today, with realistic spread.
- Text of real length, including some long names, so the layout gets tested.
- If it will ship as a demo, label it "Sample data".
- Never invent testimonials, customer logos, ratings or user counts for a real product. Leave a clear slot and ask for the real ones.

## 8. Punctuation and case

- Sentence case for headings, buttons, labels and menus.
- No period on headings, labels, buttons or single-line list items. Use periods in full sentences of body copy.
- Curly quotes and apostrophes (“ ” ’), a real ellipsis (…), en dash for ranges (Mon–Fri).
- Numerals for numbers ("3 files", not "three files") in UI.
- Few em dashes. Prefer a period.
- Few exclamation marks. Zero in errors.

## 9. Before and after

| Generated | Better |
| --- | --- |
| Supercharge your team's velocity with next-generation issue tracking | Assign bugs, track progress, ship fixes |
| Welcome back, Alex! ✨ Ready to unleash today's potential? | Open tasks |
| It's not just a dashboard, it's your command center | Revenue, churn and signups in one place |
| 100% client-side WebAssembly processing | Compress images without uploading them *(only if privacy is the point)* |
| [Submit] | [Create account] |
| [Add a reference] + "Add a reference to something whose value you know, then type its value." | [Add a known value] |
| [Select items to import] (disabled) | [Import] (disabled) + "Select at least one item" |
| Oops! Something went wrong 😢 | Couldn't load invoices. [Try again] |
| Trusted by 10,000+ teams worldwide | *(real logos with permission, or nothing)* |
