#!/usr/bin/env node
// unslopify slop-scan: a static scanner for common AI design tells.
// Zero dependencies. Node 18+.
// It is a smoke alarm, not a judge: a flagged item with a real reason can stay.

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, extname, relative, resolve } from "node:path";

const HELP = `Usage: node slop-scan.mjs [paths...] [options]

Scans HTML, CSS, JSX, TSX, Vue, Svelte, Astro and MDX files for AI design tells.
Paths can be files or folders. Defaults to the current folder.

Options:
  --json           Print findings as JSON
  --all            Show every match (default: 6 examples per rule)
  --level <lvl>    Minimum level to show: info | warn | error (default: info)
  --strict         Exit with code 1 when any error-level finding exists
  --help           Show this help

Levels:
  error  almost always a tell or a broken floor (fix it)
  warn   usually a tell (fix unless there's a stated reason)
  info   worth a look (often fine when chosen on purpose)
`;

// ---------- args ----------
const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  process.stdout.write(HELP);
  process.exit(0);
}
const opt = { json: false, all: false, level: "info", strict: false, paths: [] };
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--json") opt.json = true;
  else if (a === "--all") opt.all = true;
  else if (a === "--strict") opt.strict = true;
  else if (a === "--level") opt.level = args[++i];
  else if (a.startsWith("--level=")) opt.level = a.split("=")[1];
  else if (a.startsWith("--")) {
    console.error(`Unknown option: ${a}`);
    process.exit(2);
  } else opt.paths.push(a);
}
if (opt.paths.length === 0) opt.paths.push(".");
const LEVELS = { info: 0, warn: 1, error: 2 };
if (!(opt.level in LEVELS)) {
  console.error(`--level must be info, warn or error`);
  process.exit(2);
}

// ---------- file walk ----------
const EXT = new Set([".html", ".htm", ".css", ".scss", ".sass", ".less", ".js", ".jsx", ".ts", ".tsx", ".mjs", ".vue", ".svelte", ".astro", ".mdx"]);
const MARKUP = new Set([".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte", ".astro", ".mdx"]);
const STYLE = new Set([".css", ".scss", ".sass", ".less"]);
const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "build", ".next", "out", "coverage", ".turbo", ".vercel", ".svelte-kit", ".nuxt", ".output", "vendor", ".unslop", ".cache", "public/build", "storybook-static"]);
const MAX_BYTES = 1_000_000;

const files = [];
function walk(p) {
  let st;
  try { st = statSync(p); } catch { return; }
  if (st.isDirectory()) {
    const base = p.split(/[\\/]/).pop();
    if (SKIP_DIRS.has(base)) return;
    for (const e of readdirSync(p)) walk(join(p, e));
  } else if (st.isFile()) {
    const ext = extname(p).toLowerCase();
    if (!EXT.has(ext)) return;
    if (/\.min\.(js|css)$/.test(p) || /\.(test|spec)\.[jt]sx?$/.test(p) || /\.d\.ts$/.test(p)) return;
    if (st.size > MAX_BYTES) return;
    files.push(p);
  }
}
for (const p of opt.paths) {
  if (!existsSync(p)) { console.error(`Not found: ${p}`); process.exit(2); }
  walk(resolve(p));
}

// ---------- helpers ----------
const PURPLE_HEX = /#(?:6366f1|4f46e5|4338ca|818cf8|8b5cf6|7c3aed|6d28d9|a78bfa|a855f7|9333ea|7e22ce|c084fc|d946ef|c026d3)\b/i;
const TW_PURPLE = /\b(?:bg|text|from|via|to|border|ring|fill|stroke|shadow|outline|decoration|accent|divide)-(?:indigo|violet|purple)-(?:[3-8]00)\b/;
const TW_GRAD_PURPLE = /\b(?:from|via|to)-(?:indigo|violet|purple|fuchsia|pink)-\d{2,3}\b/;
const GRADIENT = /(?:linear-gradient|radial-gradient|conic-gradient|bg-gradient-to-|bg-linear-to-|bg-radial|bg-conic)/;

const HYPE = new RegExp(
  "\\b(?:" +
    [
      "elevate[sd]?", "elevating", "supercharge[sd]?", "supercharging", "unleash(?:es|ed|ing)?", "empower(?:s|ed|ing|ment)?",
      "seamless(?:ly)?", "effortless(?:ly)?", "revolutioni[sz](?:e|es|ed|ing)", "cutting[- ]edge", "next[- ]gen(?:eration)?",
      "state[- ]of[- ]the[- ]art", "world[- ]class", "best[- ]in[- ]class", "game[- ]?changer", "game[- ]?changing",
      "delve", "leverag(?:e|es|ing)", "synerg(?:y|ies|istic)", "blazing(?:ly)?[- ]fast", "lightning[- ]fast",
      "transformative", "reimagine[sd]?", "streamline[sd]?", "robust", "unlock the power", "unlock your",
      "take (?:it|your [a-z]+) to the next level", "in today'?s fast[- ]paced", "look no further", "say goodbye to",
      "the future of [a-z]+", "harness the power",
    ].join("|") +
    ")\\b",
  "i"
);
const NOT_JUST = /\bnot just (?:a |an |another )?[\w -]{1,40}[,;—–-]+\s*(?:it'?s|it is|but)\b/i;
const PLACEHOLDER = /lorem ipsum|dolor sit amet|\bjohn doe\b|\bjane doe\b|\bacme\b|\bglobex\b|\binitech\b|\bfeature (?:one|two|three|1|2|3)\b|\bcompany name\b|\byour company\b|\bproduct name\b|\buser name here\b|\bplaceholder text\b/i;
const FAKE_PROOF = /\b(?:trusted|loved|used|chosen) by (?:over )?[\d,.]+\s*[kKmM]?\+?|\b\d{1,3}(?:,\d{3})*[kKmM]?\+\s*(?:happy |active |satisfied )?(?:users|customers|teams|developers|companies|businesses|creators)\b|\b99\.9+%|★★★★★|\b(?:4\.9|5\.0)\s*\/\s*5\b/i;
const LEAKAGE = /\b(?:built|made|crafted|powered) (?:with|by|using) (?:react|next\.?js|vue|svelte|tailwind(?:css)?|shadcn|vite|astro|hugo|remix|gpt[-\w.]*|claude|openai|llms?|ai)\b|\bclient[- ]side\b|\bserver[- ]side\b|\bno mocks\b|\bwebsockets?\b|\bwebassembly\b|\bwasm\b|\b100% (?:client|local|private|in[- ]browser)|\bprocessed locally\b|\bruns (?:entirely )?in your browser\b|\bmock(?:ed)? data\b|\bdemo data\b/i;
const EMOJI = /\p{Extended_Pictographic}/u;
const EMOJI_EXCLUDE = /[©®™‼⁉↔-↙↩↪⌚⌛⌨⏏⏩-⏳⏸-⏺Ⓜ▪▫▶◀◻-◾☑✔✖➖➗➰➿⤴⤵⬅-⬇⬛⬜⭐⭕〰〽㊗㊙]/u;

function isCommentLine(t) {
  return /^(?:\/\/|\/\*|\*|<!--|\{\s*\/\*|#\s)/.test(t);
}

// Pull out human-facing text from a line: text nodes and string literals.
function textCandidates(line, ext) {
  const out = [];
  const t = line.trim();
  if (!t || isCommentLine(t)) return out;
  if (/^(?:import|export \{|export \* from)\b|require\(/.test(t)) return out;
  if (ext === ".mdx") { out.push(t); return out; }
  if (STYLE.has(ext)) {
    const m = t.match(/content:\s*(["'])(.*?)\1/);
    if (m) out.push(m[2]);
    return out;
  }
  // text between tags
  for (const m of line.matchAll(/>([^<>{}]+)</g)) { const s = m[1].trim(); if (s) out.push(s); }
  // a bare text line inside markup
  if (MARKUP.has(ext) && !/[<>{}=;()]/.test(t) && /[A-Za-z]{2,}\s+[A-Za-z]{2,}/.test(t)) out.push(t);
  // string literals (skip class lists and paths)
  for (const m of line.matchAll(/(["'`])((?:\\.|(?!\1)[^\\])*?)\1/g)) {
    const s = m[2];
    if (s.length < 3) continue;
    if (/^[\w\-:/[\]().#%!&>+~*,@ ]+$/.test(s) && /(?:^|\s)[\w-]+:[\w-]|\b(?:flex|grid|px-|py-|mt-|text-|bg-|rounded)/.test(s)) continue; // class list
    if (/^(?:\.{0,2}\/|https?:|@\/|~\/|#[\da-f]{3,8}$)/i.test(s)) continue; // path, url, color
    out.push(s);
  }
  return out;
}

// ---------- rules ----------
// line rules: test(line, trimmed, ext, texts) -> boolean
const RULES = [
  {
    id: "purple-gradient", level: "error", title: "Purple / indigo gradient",
    fix: "Use a flat, confident color. Gradients only when they are the brand mark.",
    test: (l) => GRADIENT.test(l) && (PURPLE_HEX.test(l) || TW_GRAD_PURPLE.test(l)),
  },
  {
    id: "gradient-text", level: "error", title: "Gradient text",
    fix: "Solid text color. Let size and weight carry the emphasis.",
    test: (l) => (/\bbg-clip-text\b/.test(l) && /\btext-transparent\b/.test(l)) || /background-clip:\s*text/.test(l) || /-webkit-text-fill-color:\s*transparent/.test(l),
  },
  {
    id: "indigo-default", level: "warn", title: "Default indigo / violet accent",
    fix: "Pick the accent from the brand. Tinted neutrals plus one accent.",
    test: (l) => (TW_PURPLE.test(l) || PURPLE_HEX.test(l)) && !GRADIENT.test(l),
  },
  {
    id: "accent-stripe", level: "warn", title: "Colored side-stripe border",
    fix: "Show selection with fill or weight, status with a word. Keep a line only for a real sequence (timeline).",
    test: (l) => /\bborder-[lrse]-(?:[2-8]|\[\d+px\])(?![\w-])/.test(l) || /border-(?:left|right|inline-start|inline-end)(?:-width)?:\s*(?:[2-9]|1\d)px/.test(l),
  },
  {
    id: "fake-telemetry", level: "warn", title: "Pulsing badge / fake live status",
    fix: "Badges only for exceptional or changing state. Animate only a process that is really running.",
    test: (l, t, ext, texts) =>
      (/\banimate-ping\b/.test(l) && !/&&|\?\s*["'`]/.test(l)) ||
      texts.some((s) => /^(?:live|active|verified|online|synced|system ready|all systems (?:go|operational)|operational)$/i.test(s.trim()) && s.trim() === s.trim().toUpperCase()),
  },
  {
    id: "pulse", level: "info", title: "Always-on pulse animation",
    fix: "Pulse only while a process is really running (listening, streaming, syncing). Static states don't pulse.",
    test: (l) => {
      if (/skeleton|shimmer|loading|placeholder|typing|cursor|caret|stream|listening|record/i.test(l)) return false;
      if (/&&|\?\s*["'`]/.test(l)) return false; // conditional: probably tied to a real state
      return /\banimate-pulse\b/.test(l) || /animation(?:-name)?:[^;}]*\b(?:pulse|ping|glow)\b[^;}]*infinite/i.test(l);
    },
  },
  {
    id: "emoji-ui", level: "warn", title: "Emoji used as UI icon or decoration",
    fix: "No emoji in headings, nav, buttons or bullets. Use one icon set, or no icon.",
    test: (l, t, ext, texts) => MARKUP.has(ext) && texts.some((s) => EMOJI.test(s.replace(new RegExp(EMOJI_EXCLUDE.source, "gu"), ""))),
  },
  {
    id: "hype-copy", level: "warn", title: "Hype / template copy",
    fix: "Say what it does, for whom, with a concrete noun and a number. See references/copy.md.",
    test: (l, t, ext, texts) => texts.some((s) => HYPE.test(s) || NOT_JUST.test(s)),
  },
  {
    id: "placeholder-content", level: "error", title: "Placeholder content",
    fix: "Real content, or realistic sample data for this domain (see copy.md § Sample data).",
    test: (l, t, ext, texts) => texts.some((s) => PLACEHOLDER.test(s)),
  },
  {
    id: "fake-proof", level: "warn", title: "Unverified social proof / stats",
    fix: "Real numbers with a source, real logos with permission, or nothing.",
    test: (l, t, ext, texts) => texts.some((s) => FAKE_PROOF.test(s)) || (MARKUP.has(ext) && FAKE_PROOF.test(l.replace(/<[^>]*>/g, " ").replace(/\s+/g, " "))),
  },
  {
    id: "context-leakage", level: "warn", title: "Possible context leakage (stack or brief in UI copy)",
    fix: "Users see their task, not how it was built. Keep only if it is the selling point.",
    test: (l, t, ext, texts) => texts.some((s) => LEAKAGE.test(s)),
  },
  {
    id: "section-number", level: "warn", title: "Section numbering / slash eyebrow",
    fix: "Remove '01 —' and '// LABEL' kickers. Keep numbers only for real ordered steps.",
    test: (l, t, ext, texts) => texts.some((s) => /^(?:0\d|\d\d)\s*(?:[—–\/.·:|]|--)\s*[A-Za-z]/.test(s.trim()) || /^\/\/\s*[A-Z]{3,}/.test(s.trim())),
  },
  {
    id: "transition-all", level: "warn", title: "transition: all",
    fix: "List the properties (transform, opacity). 150–250ms ease-out for UI.",
    test: (l) => /\btransition-all\b/.test(l) || /transition(?:-property)?:\s*all\b/.test(l),
  },
  {
    id: "scale-zero", level: "warn", title: "Entrance from scale(0)",
    fix: "Enter from scale(0.95) with opacity 0. Nothing appears from a point.",
    test: (l) => /scale\(\s*0\s*\)/.test(l) || /(?<![\w-])scale-0(?![\w.-])/.test(l) || /scale:\s*0[,\s}]/.test(l),
  },
  {
    id: "blob", level: "warn", title: "Large blur (aurora blob?)",
    fix: "Remove blurred color blobs. If the area feels empty, fix hierarchy or content.",
    test: (l) => /(?<![\w-])blur-(?:2xl|3xl|\[(?:[4-9]\d|\d{3,})px\])/.test(l) || /(?<!backdrop-)filter:\s*blur\(\s*(?:[4-9]\d|\d{3,})px/.test(l),
  },
  {
    id: "glow", level: "warn", title: "Colored glow shadow",
    fix: "Neutral, layered, low-opacity shadows, or none.",
    test: (l) => {
      if (/\bshadow-(?:indigo|violet|purple|fuchsia|pink|cyan|sky|blue|emerald|teal|rose|lime|green|amber|orange|red)-\d{3}/.test(l)) return true;
      const m = l.match(/(?:drop-)?shadow-\[0_0_\d{2,}px[^\]]*\]|(?:box|text)-shadow:\s*0(?:px)?\s+0(?:px)?\s+(?:[1-9]\d|\d{3,})px[^;}]*/);
      if (!m) return false;
      const s = m[0].replace(/_/g, " ");
      const neutral = /rgba?\(\s*(\d+)\s*,\s*\1\s*,\s*\1\b|rgb\(\s*(\d+)\s+\2\s+\2\b|#(?:000|111|222|333|fff)(?:[0-9a-f]{3})?\b|\bblack\b|\bwhite\b|transparent/i;
      return !neutral.test(s);
    },
  },
  {
    id: "outline-none", level: "info", title: "Focus outline removed",
    fix: "Fine only if a visible :focus-visible style replaces it (2px ring, offset 2px). Tab through the page to check.",
    test: (l) => (/\boutline-none\b/.test(l) || /outline:\s*(?:none|0)\b/.test(l)) && !/focus-visible:|focus:ring|ring-|:focus-visible/.test(l),
  },
  {
    id: "no-zoom", level: "error", title: "Zoom disabled",
    fix: "Remove user-scalable=no and maximum-scale=1. People need to zoom.",
    test: (l) => /user-scalable\s*=\s*(?:no|0)|maximum-scale\s*=\s*1(?:\.0)?\b/.test(l),
  },
  {
    id: "generic-cta", level: "info", title: "Generic button or link label",
    fix: "Verb plus object that says what happens: 'Create invoice', 'See pricing'.",
    test: (l, t, ext, texts) => MARKUP.has(ext) && /<(?:a|button)\b|<Button\b|<Link\b/.test(l) && texts.some((s) => /^(?:get started|learn more|submit|click here|read more|sign up now|try it (?:free|now)|explore|discover more|let'?s go)$/i.test(s.trim())),
  },
  {
    id: "bounce", level: "info", title: "Bounce / overshoot easing",
    fix: "Ease-out for UI. Springs only for drag and gestures, or a playful brand.",
    test: (l) => /\banimate-bounce\b/.test(l) || /cubic-bezier\(\s*[\d.]+\s*,\s*(?:1\.[1-9]|[2-9])/.test(l),
  },
  {
    id: "sparkles", level: "info", title: "Sparkles icon for AI",
    fix: "Name what the feature does instead ('Summarize', 'Draft reply').",
    test: (l) => /\bSparkles?(?:Icon)?\b/.test(l) && /import|<Sparkle/.test(l),
  },
  {
    id: "italic-serif-accent", level: "info", title: "Italic serif accent inside a headline?",
    fix: "One family per headline unless the brand is built on this.",
    test: (l) => /<h[1-3]\b[^>]*>.*<(?:em|i|span)\b[^>]*(?:italic|serif)/.test(l) || (/<h[1-3]\b/.test(l) && /<(?:em|i)\b/.test(l) && /font-serif|serif/.test(l)),
  },
  {
    id: "pure-black", level: "info", title: "Pure black background",
    fix: "Use a tinted near-black. Pure #000 with #fff text glares.",
    test: (l) => /background(?:-color)?:\s*(?:#000(?:000)?|black|rgb\(\s*0\s*,\s*0\s*,\s*0\s*\))\s*[;!}]/i.test(l) || /(?<![\w/:-])bg-black(?![\w/-])/.test(l),
  },
];

// counted rules: flagged only past a threshold across the project
const COUNTED = [
  {
    id: "eyebrow", level: "warn", min: 3, infoMin: 1, title: "Tracked all-caps labels (eyebrows)",
    fix: "Sentence-case heading alone. Keep caps for one rare role, like table headers.",
    test: (l) => /\buppercase\b/.test(l) && /\btracking-(?:wide|wider|widest|\[)/.test(l) || (/text-transform:\s*uppercase/.test(l) && /letter-spacing/.test(l)),
  },
  {
    id: "glass", level: "warn", min: 4, infoMin: 2, title: "Glass / backdrop blur on many surfaces",
    fix: "Solid surfaces. Keep blur for one floating layer over moving content.",
    test: (l) => /\bbackdrop-blur\b|backdrop-blur-|backdrop-filter:\s*blur/.test(l),
  },
  {
    id: "hover-lift", level: "info", min: 3, title: "Hover lift on many elements",
    fix: "Hover effects only on clickable things, and subtle (background or border shift).",
    test: (l) => /hover:-translate-y-|hover:scale-1[01]\d|group-hover:-translate-y-/.test(l) || /:hover[^{]*\{[^}]*translateY\(\s*-/.test(l),
  },
  {
    id: "scroll-reveal", level: "warn", min: 3, infoMin: 1, title: "Scroll-triggered reveals",
    fix: "Content visible by default. No fade-up on every section.",
    test: (l) => /\bwhileInView\b|data-aos=|AOS\.init|ScrollTrigger|useInView\(|IntersectionObserver/.test(l),
  },
  {
    id: "icon-tile", level: "info", min: 3, title: "Icons in tinted squares/circles",
    fix: "Inline icon at text size, or no icon. Better: show the real object.",
    test: (l) => /items-center/.test(l) && /justify-center/.test(l) && /\brounded(?:-(?:md|lg|xl|2xl|full))?\b/.test(l) && /(?<![\w:-])bg-[a-z]+-(?:50|100|[4-6]00\/(?:5|10|15|20))(?![\w-])/.test(l) && /(?<![\w:-])(?:w|h|size)-(?:8|9|10|11|12|14|16)(?![\w.-])/.test(l),
  },
  {
    id: "em-dash", level: "info", min: 5, title: "Many em dashes in UI copy",
    fix: "Prefer a period. Em-dash rhythm reads as generated.",
    testText: (s) => /—/.test(s),
  },
  {
    id: "dot-separator", level: "info", min: 4, title: "Dot separators in copy",
    fix: "Use a word, commas, or aligned columns.",
    testText: (s) => /\s·\s/.test(s),
  },
  {
    id: "heading-period", level: "info", min: 2, title: "Periods at the end of headings",
    fix: "No period on headings unless it's one deliberate statement.",
    test: (l) => /<h[1-3][^>]*>[^<]{2,80}[a-z]\.\s*<\/h[1-3]>/i.test(l),
  },
];

// ---------- scan ----------
const findings = new Map(); // id -> {rule, hits: [{file, line, snippet}]}
function add(rule, file, lineNo, line) {
  if (!findings.has(rule.id)) findings.set(rule.id, { rule, hits: [] });
  findings.get(rule.id).hits.push({ file, line: lineNo, snippet: line.trim().slice(0, 140) });
}

const project = {
  fontSizes: new Map(), // value -> count
  radii: new Map(),
  hexes: new Set(),
  offGrid: [],
  families: new Set(),
  imgNoAlt: [],
};

for (const f of files) {
  let src;
  try { src = readFileSync(f, "utf8"); } catch { continue; }
  const ext = extname(f).toLowerCase();
  const rel = relative(process.cwd(), f) || f;
  const lines = src.split(/\r?\n/);
  lines.forEach((line, i) => {
    const t = line.trim();
    if (!t) return;
    const comment = isCommentLine(t);
    const texts = comment ? [] : textCandidates(line, ext);
    for (const r of RULES) {
      if (comment) continue;
      try { if (r.test(line, t, ext, texts)) add(r, rel, i + 1, line); } catch { /* ignore */ }
    }
    for (const r of COUNTED) {
      if (comment) continue;
      const hit = r.test ? r.test(line) : texts.some(r.testText);
      if (hit) add(r, rel, i + 1, line);
    }
    if (comment) return;
    // project-level collection
    for (const m of line.matchAll(/font-size:\s*([\d.]+)(px|rem|em)\b/g)) {
      const px = m[2] === "px" ? +m[1] : +m[1] * 16;
      project.fontSizes.set(px, (project.fontSizes.get(px) || 0) + 1);
    }
    for (const m of line.matchAll(/(?<![\w-])text-\[([\d.]+)(px|rem)\]/g)) {
      const px = m[2] === "px" ? +m[1] : +m[1] * 16;
      project.fontSizes.set(px, (project.fontSizes.get(px) || 0) + 1);
    }
    const TW_SIZES = { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, "2xl": 24, "3xl": 30, "4xl": 36, "5xl": 48, "6xl": 60, "7xl": 72, "8xl": 96, "9xl": 128 };
    for (const m of line.matchAll(/(?<![\w-])(?:[a-z0-9]+:)*text-(xs|sm|base|lg|xl|[2-9]xl)(?![\w-])/g)) {
      const px = TW_SIZES[m[1]];
      project.fontSizes.set(px, (project.fontSizes.get(px) || 0) + 1);
    }
    for (const m of line.matchAll(/border-radius:\s*([\d.]+)px/g)) project.radii.set(+m[1], (project.radii.get(+m[1]) || 0) + 1);
    for (const m of line.matchAll(/(?<![\w-])rounded(?:-[trblse]{1,2})?-(none|sm|md|lg|xl|2xl|3xl|\[[\d.]+px\])(?![\w-])/g)) project.radii.set(m[1], (project.radii.get(m[1]) || 0) + 1);
    for (const m of line.matchAll(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g)) project.hexes.add(m[0].toLowerCase());
    for (const m of line.matchAll(/(?:margin|padding|gap|row-gap|column-gap)(?:-(?:top|right|bottom|left|inline|block)(?:-start|-end)?)?:\s*([^;}{]+)/g)) {
      for (const n of m[1].matchAll(/(\d+(?:\.\d+)?)px/g)) {
        const v = +n[1];
        if (v > 2 && v % 4 !== 0) project.offGrid.push({ file: rel, line: i + 1, value: `${v}px` });
      }
    }
    for (const m of line.matchAll(/(?<![\w-])(?:[a-z]+:)*(?:p|px|py|pt|pb|pl|pr|ps|pe|m|mx|my|mt|mb|ml|mr|ms|me|gap|gap-x|gap-y|space-x|space-y)-\[(\d+(?:\.\d+)?)px\]/g)) {
      const v = +m[1];
      if (v > 2 && v % 4 !== 0) project.offGrid.push({ file: rel, line: i + 1, value: `${v}px` });
    }
    // font families: CSS, CSS variables, Tailwind config, next/font, Google Fonts links
    for (const m of line.matchAll(/font-family:\s*([^;}{]+)/g)) project.families.add(m[1].split(",")[0].replace(/["']/g, "").trim());
    for (const m of line.matchAll(/--font(?:-family)?(?:-(?:sans|serif|mono|display|heading|body|text|ui))?:\s*["']?([A-Z][\w ]{1,30}?)["']?\s*[,;]/g)) project.families.add(m[1].trim());
    for (const m of line.matchAll(/\b(?:sans|serif|mono|display|heading|body)\s*:\s*\[\s*["']([A-Z][\w ]{1,30})["']/g)) project.families.add(m[1].trim());
    for (const m of line.matchAll(/\bfontFamily\s*:\s*["']([A-Z][\w ]{1,30})["']/g)) project.families.add(m[1].trim());
    if (/next\/font\/(?:google|local)/.test(line)) {
      const names = line.match(/\{([^}]*)\}/);
      if (names) for (const n of names[1].split(",")) { const v = n.trim().split(/\s+as\s+/)[0]; if (/^[A-Z]/.test(v)) project.families.add(v.replace(/_/g, " ")); }
    }
    for (const m of line.matchAll(/fonts\.googleapis\.com\/css2?\?[^"'\s]*/g)) for (const fm of m[0].matchAll(/family=([^:&"']+)/g)) project.families.add(decodeURIComponent(fm[1]).replace(/\+/g, " ").trim());
  });
  if (MARKUP.has(ext)) {
    for (const m of src.matchAll(/<img\b[^>]*>/gis)) {
      if (!/\balt\s*=/.test(m[0])) {
        const lineNo = src.slice(0, m.index).split("\n").length;
        project.imgNoAlt.push({ file: rel, line: lineNo, snippet: m[0].replace(/\s+/g, " ").slice(0, 140) });
      }
    }
  }
}

// apply thresholds for counted rules
for (const r of COUNTED) {
  const f = findings.get(r.id);
  if (!f) continue;
  const n = f.hits.length;
  if (n >= r.min) f.level = r.level;
  else if (r.infoMin && n >= r.infoMin) f.level = "info";
  else findings.delete(r.id);
}

// project-level findings
const projectFindings = [];
const sizes = [...project.fontSizes.keys()].sort((a, b) => a - b);
if (sizes.length > 7) projectFindings.push({ id: "font-size-sprawl", level: "warn", title: `${sizes.length} distinct font sizes`, detail: sizes.map((s) => `${+s.toFixed(2)}px`).join(", "), fix: "Keep 5–6 sizes from one scale (ratio 1.2–1.333)." });
const radii = [...project.radii.keys()];
if (radii.length > 5) projectFindings.push({ id: "radius-sprawl", level: "info", title: `${radii.length} distinct border radii`, detail: radii.join(", "), fix: "One radius scale (e.g. 6/10/16) plus full for pills. Nested radius = outer − padding." });
if (project.hexes.size > 24) projectFindings.push({ id: "palette-sprawl", level: "info", title: `${project.hexes.size} distinct hex colors in source`, detail: [...project.hexes].slice(0, 30).join(" "), fix: "Move colors into tokens: tinted neutrals, one accent, semantic colors." });
if (project.offGrid.length) {
  const vals = [...new Set(project.offGrid.map((o) => o.value))];
  projectFindings.push({ id: "off-grid-spacing", level: "info", title: `${project.offGrid.length} spacing values off the 4px grid`, detail: vals.slice(0, 20).join(", ") + "\n" + project.offGrid.slice(0, opt.all ? 1e9 : 6).map((o) => `    ${o.file}:${o.line}  ${o.value}`).join("\n"), fix: "Use the spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128." });
}
const fam = [...project.families].filter((x) => x && !/^(?:var\(|theme\(|\$|@|inherit|initial|unset|system-ui|-apple-system|BlinkMacSystemFont|sans-serif|serif|monospace|cursive|ui-|Apple Color Emoji|Segoe UI Emoji)/i.test(x));
const DEFAULTS = /^(?:Inter|Roboto|Arial|Helvetica(?: Neue)?|Open Sans|Poppins|Montserrat)$/i;
const SECOND = /^(?:Instrument Serif|Fraunces|Playfair(?: Display)?|Cormorant(?: Garamond)?|Space Grotesk|JetBrains Mono|DM Serif Display|Newsreader)$/i;
if (fam.length && fam.every((x) => DEFAULTS.test(x))) projectFindings.push({ id: "font-default", level: "info", title: `Only default fonts: ${fam.join(", ")}`, fix: "Fine for product UI if chosen. Was it chosen? Marketing pages usually want a display face with character." });
const sec = fam.filter((x) => SECOND.test(x));
if (sec.length) projectFindings.push({ id: "font-second-order", level: "info", title: `"Tasteful AI" reflex fonts: ${sec.join(", ")}`, fix: "Fine if the domain calls for it (editorial, culture). Otherwise pick from references, not from 'fonts that look designed'." });
if (fam.length > 3) projectFindings.push({ id: "font-family-sprawl", level: "warn", title: `${fam.length} font families: ${fam.join(", ")}`, fix: "Two families (display + text), plus mono for code only." });
if (project.imgNoAlt.length) projectFindings.push({ id: "img-alt", level: "warn", title: `${project.imgNoAlt.length} <img> without alt`, detail: project.imgNoAlt.slice(0, opt.all ? 1e9 : 6).map((o) => `    ${o.file}:${o.line}  ${o.snippet}`).join("\n"), fix: "Alt text that says what the image shows, or alt=\"\" for decoration." });

// ---------- output ----------
const min = LEVELS[opt.level];
const lineFindings = [...findings.values()]
  .map((f) => ({ id: f.rule.id, level: f.level || f.rule.level, title: f.rule.title, fix: f.rule.fix, hits: f.hits }))
  .filter((f) => LEVELS[f.level] >= min)
  .sort((a, b) => LEVELS[b.level] - LEVELS[a.level] || b.hits.length - a.hits.length);
const projFiltered = projectFindings.filter((f) => LEVELS[f.level] >= min);

const counts = { error: 0, warn: 0, info: 0 };
for (const f of lineFindings) counts[f.level]++;
for (const f of projFiltered) counts[f.level]++;

if (opt.json) {
  process.stdout.write(JSON.stringify({ files: files.length, counts, findings: lineFindings, project: projFiltered }, null, 2) + "\n");
} else {
  const tag = { error: "ERROR", warn: "WARN ", info: "INFO " };
  const out = [];
  out.push(`unslopify slop-scan: ${files.length} files, ${counts.error} error, ${counts.warn} warn, ${counts.info} info`);
  if (!files.length) out.push("No matching files. Pass a source folder or files (html, css, jsx, tsx, vue, svelte, astro, mdx).");
  for (const f of lineFindings) {
    out.push("");
    out.push(`${tag[f.level]} ${f.title}  [${f.id}] ×${f.hits.length}`);
    const shown = opt.all ? f.hits : f.hits.slice(0, 6);
    for (const h of shown) out.push(`    ${h.file}:${h.line}  ${h.snippet}`);
    if (shown.length < f.hits.length) out.push(`    … ${f.hits.length - shown.length} more (use --all)`);
    out.push(`    Fix: ${f.fix}`);
  }
  if (projFiltered.length) {
    out.push("");
    out.push("Project checks");
    for (const f of projFiltered) {
      out.push(`${tag[f.level]} ${f.title}  [${f.id}]`);
      if (f.detail) out.push(f.detail.startsWith("    ") ? f.detail : `    ${f.detail}`);
      out.push(`    Fix: ${f.fix}`);
    }
  }
  out.push("");
  out.push("This is a smoke alarm, not a judge. Keep a flagged item only if this project has a real reason for it.");
  out.push("Next: render it (scripts/shoot.mjs) and check what a regex can't see, using references/tells.md.");
  process.stdout.write(out.join("\n") + "\n");
}
// exitCode, not exit(): exit() can cut off large output when stdout is a pipe
process.exitCode = opt.strict && counts.error > 0 ? 1 : 0;
