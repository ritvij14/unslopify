#!/usr/bin/env node
// unslopify shoot: screenshots at several widths plus measured render checks.
// Needs Playwright (the "playwright" npm package and a Chromium build).

import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { resolve, join, basename, extname, relative } from "node:path";
import { pathToFileURL } from "node:url";
import { homedir } from "node:os";
import { execSync } from "node:child_process";

const HELP = `Usage: node shoot.mjs <url-or-html-file> [more targets...] [options]

Takes full-page and above-the-fold screenshots at several widths, then measures
problems a screenshot can hide: horizontal overflow, tiny text, low contrast,
small tap targets, missing focus styles, content hidden until scrolled,
font-size sprawl, images without alt, inputs without labels, console errors.

Options:
  --out <dir>         Output folder (default: .unslop/shots)
  --widths <list>     Comma-separated widths (default: 1440,768,390)
  --dark              Also capture with prefers-color-scheme: dark
  --wait <ms>         Extra wait after load (default: 600)
  --no-full           Only above-the-fold screenshots
  --json              Print the report as JSON instead of text
  --help              Show this help

Playwright lookup order: this project, ~/.cache/unslopify, global npm.
If missing, install once into the shared cache:
  npm i --prefix ~/.cache/unslopify playwright && npx --prefix ~/.cache/unslopify playwright install chromium
`;

// ---------- args ----------
const argv = process.argv.slice(2);
if (!argv.length || argv.includes("--help") || argv.includes("-h")) {
  process.stdout.write(HELP);
  process.exit(argv.length ? 0 : 2);
}
const opt = { out: ".unslop/shots", widths: [1440, 768, 390], dark: false, wait: 600, full: true, json: false, targets: [] };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--out") opt.out = argv[++i];
  else if (a === "--widths") opt.widths = argv[++i].split(",").map((n) => parseInt(n, 10)).filter(Boolean);
  else if (a === "--dark") opt.dark = true;
  else if (a === "--wait") opt.wait = parseInt(argv[++i], 10) || 0;
  else if (a === "--no-full") opt.full = false;
  else if (a === "--json") opt.json = true;
  else if (a.startsWith("--")) { console.error(`Unknown option: ${a}`); process.exit(2); }
  else opt.targets.push(a);
}

// ---------- find playwright ----------
function loadPlaywright() {
  const bases = [join(process.cwd(), "noop.js"), join(homedir(), ".cache/unslopify/noop.js")];
  try { bases.push(join(execSync("npm root -g", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(), "noop.js")); } catch { /* no npm */ }
  for (const b of bases) {
    const req = createRequire(b);
    for (const name of ["playwright", "playwright-core", "@playwright/test"]) {
      try { return req(name); } catch { /* try next */ }
    }
  }
  return null;
}
const pw = loadPlaywright();
if (!pw || !pw.chromium) {
  console.error("Playwright not found.\nInstall once into a shared cache:\n  npm i --prefix ~/.cache/unslopify playwright && npx --prefix ~/.cache/unslopify playwright install chromium\nOr add it to this project:\n  npm i -D playwright && npx playwright install chromium\nIf you can't install it, take screenshots with any browser tool you have at 1440, 768 and 390 wide.");
  process.exit(3);
}

// ---------- helpers ----------
function toUrl(t) {
  if (/^(?:https?|file):\/\//i.test(t)) return t;
  if (/^localhost(?::\d+)?/i.test(t)) return `http://${t}`;
  const p = resolve(t);
  if (!existsSync(p)) throw new Error(`Not a URL and no such file: ${t}`);
  return pathToFileURL(p).href;
}
function slug(t) {
  let s = t;
  if (/^(?:https?|file):\/\//i.test(t)) {
    const u = new URL(t);
    s = (u.host + u.pathname).replace(/\/$/, "") || "page";
  } else s = basename(t, extname(t)) === "index" ? basename(resolve(t, "..")) + "-index" : basename(t, extname(t));
  return s.replace(/[^\w.-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "page";
}
const heightFor = (w) => (w <= 480 ? 844 : w <= 900 ? 1024 : 900);
const show = (p) => { const r = relative(process.cwd(), p); return r.startsWith("..") ? p : r; };

// Runs inside the page. Returns measurements.
function measure({ mobile }) {
  const W = window.innerWidth;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const rgbaCache = new Map();
  function rgba(c) {
    if (rgbaCache.has(c)) return rgbaCache.get(c);
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = "rgba(0,0,0,0)";
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    const v = [d[0], d[1], d[2], d[3] / 255];
    rgbaCache.set(c, v);
    return v;
  }
  const blend = (top, bot) => {
    const a = top[3] + bot[3] * (1 - top[3]);
    if (a === 0) return [0, 0, 0, 0];
    return [0, 1, 2].map((i) => (top[i] * top[3] + bot[i] * bot[3] * (1 - top[3])) / a).concat(a);
  };
  const lum = ([r, g, b]) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const pageBg = (() => {
    for (const el of [document.body, document.documentElement]) {
      if (!el) continue;
      const c = rgba(getComputedStyle(el).backgroundColor);
      if (c[3] > 0) return blend(c, [255, 255, 255, 1]);
    }
    return matchMedia("(prefers-color-scheme: dark)").matches && /dark/.test(getComputedStyle(document.documentElement).colorScheme) ? [18, 18, 18, 1] : [255, 255, 255, 1];
  })();
  function effectiveBg(el) {
    const layers = [];
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.backgroundImage && cs.backgroundImage !== "none") return null; // gradient or image: unknown
      const c = rgba(cs.backgroundColor);
      if (c[3] > 0) { layers.push(c); if (c[3] >= 1) break; }
    }
    let bg = pageBg;
    for (let i = layers.length - 1; i >= 0; i--) bg = blend(layers[i], bg);
    return bg;
  }
  function cumulativeOpacity(el) {
    let o = 1;
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity || "1");
    return o;
  }
  function sel(el) {
    if (!el || el.nodeType !== 1) return "";
    if (el.id) return `#${el.id}`;
    const parts = [];
    for (let n = el, d = 0; n && n.nodeType === 1 && d < 3; n = n.parentElement, d++) {
      let s = n.tagName.toLowerCase();
      const cls = [...n.classList].filter((c) => !/[:[\]/]/.test(c)).slice(0, 2);
      if (cls.length) s += "." + cls.join(".");
      parts.unshift(s);
      if (n.id) { parts[0] = `#${n.id}`; break; }
    }
    return parts.join(" > ");
  }
  const text = (el) => (el.innerText || el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 60);

  // text-bearing elements
  const all = [...document.body.querySelectorAll("*")].filter((el) => !["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "SVG", "PATH"].includes(el.tagName.toUpperCase()));
  const textEls = all.filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1)).slice(0, 4000);

  const res = {
    width: W,
    docWidth: document.documentElement.scrollWidth,
    docHeight: document.documentElement.scrollHeight,
    title: document.title || "",
    lang: document.documentElement.lang || "",
    overflow: [],
    clipped: [],
    smallText: [],
    contrast: [],
    contrastUnknown: 0,
    tapTargets: [],
    hidden: [],
    fontSizes: {},
    fontFamilies: {},
    imgNoAlt: [],
    imgBroken: [],
    unlabeled: [],
    textColors: new Set(),
  };

  // overflow
  if (res.docWidth > W + 1) {
    for (const el of all) {
      const r = el.getBoundingClientRect();
      if (r.width && r.right > W + 1 && getComputedStyle(el).position !== "fixed") {
        const parentR = el.parentElement ? el.parentElement.getBoundingClientRect() : null;
        if (parentR && parentR.right > W + 1) continue; // report the outermost only
        res.overflow.push({ el: sel(el), by: Math.round(r.right - W), text: text(el) });
        if (res.overflow.length >= 8) break;
      }
    }
  }

  for (const el of textEls) {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || cs.visibility === "hidden" || cs.display === "none") continue;
    const op = cumulativeOpacity(el);
    if (op < 0.05) {
      res.hidden.push({ el: sel(el), text: text(el), top: Math.round(r.top + scrollY) });
      continue;
    }
    if (el.closest("[aria-hidden='true'], .sr-only, .visually-hidden")) continue;
    if (r.width <= 1 || r.height <= 1) continue;
    // text that runs off screen or is cut by an overflow-hidden ancestor
    if (res.clipped.length < 8 && cs.position !== "fixed" && !el.closest("[class*=marquee], [class*=carousel], [class*=slider], [class*=swiper], [class*=scroll]")) {
      const range = document.createRange();
      range.selectNodeContents(el);
      const tr = range.getBoundingClientRect();
      let clipR = null;
      for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) {
        const ov = getComputedStyle(n);
        if (/hidden|clip/.test(ov.overflowX) || /hidden|clip/.test(ov.overflow)) { clipR = n.getBoundingClientRect(); break; }
        if (/auto|scroll/.test(ov.overflowX)) { clipR = null; break; }
      }
      const right = Math.min(W, clipR ? clipR.right : W);
      const left = Math.max(0, clipR ? clipR.left : 0);
      if (tr.width && (tr.right > right + 2 || tr.left < left - 2) && cs.textOverflow !== "ellipsis") {
        res.clipped.push({ el: sel(el), by: Math.round(Math.max(tr.right - right, left - tr.left)), text: text(el) });
      }
    }
    const fs = parseFloat(cs.fontSize);
    const fw = parseInt(cs.fontWeight, 10) || 400;
    res.fontSizes[cs.fontSize] = (res.fontSizes[cs.fontSize] || 0) + 1;
    const fam = cs.fontFamily.split(",")[0].replace(/["']/g, "").trim();
    res.fontFamilies[fam] = (res.fontFamilies[fam] || 0) + 1;
    if (fs < 12 && !/^(?:SUP|SUB)$/.test(el.tagName)) res.smallText.push({ el: sel(el), size: cs.fontSize, text: text(el) });
    const fg = rgba(cs.color);
    res.textColors.add(cs.color);
    const bg = effectiveBg(el);
    if (!bg) { res.contrastUnknown++; continue; }
    const fgFinal = blend([fg[0], fg[1], fg[2], fg[3] * op], bg);
    const cr = ratio(fgFinal, bg);
    const large = fs >= 24 || (fs >= 18.66 && fw >= 700);
    const need = large ? 3 : 4.5;
    const disabled = el.closest("[disabled], [aria-disabled='true']");
    if (cr < need && !disabled) res.contrast.push({ el: sel(el), ratio: +cr.toFixed(2), need, size: cs.fontSize, text: text(el) });
  }

  // tap targets (touch widths)
  if (mobile) {
    const inter = document.querySelectorAll("a[href], button, input:not([type=hidden]), select, textarea, [role=button], [role=link], [role=tab], [role=checkbox], [role=switch], summary");
    for (const el of inter) {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      if (!r.width || !r.height || cs.visibility === "hidden") continue;
      // inline links inside running text are exempt
      if (el.tagName === "A" && cs.display === "inline" && el.parentElement && /^(?:P|LI|SPAN|TD|DD|LABEL)$/.test(el.parentElement.tagName) && (el.parentElement.textContent || "").trim().length > (el.textContent || "").trim().length + 20) continue;
      if (r.width < 44 || r.height < 44) {
        res.tapTargets.push({ el: sel(el), w: Math.round(r.width), h: Math.round(r.height), text: text(el) || el.getAttribute("aria-label") || "", floor: r.width < 24 || r.height < 24 });
      }
    }
  }

  // images
  for (const img of document.images) {
    if (!img.hasAttribute("alt")) res.imgNoAlt.push({ el: sel(img), src: (img.currentSrc || img.src || "").slice(-80) });
    if (img.complete && img.naturalWidth === 0 && (img.currentSrc || img.src)) res.imgBroken.push({ el: sel(img), src: (img.currentSrc || img.src).slice(-80) });
  }

  // inputs without labels
  for (const el of document.querySelectorAll("input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=reset]):not([type=image]), select, textarea")) {
    const id = el.id;
    const labelled = el.getAttribute("aria-label") || el.getAttribute("aria-labelledby") || el.getAttribute("title") || el.closest("label") || (id && document.querySelector(`label[for="${CSS.escape(id)}"]`));
    if (!labelled) res.unlabeled.push({ el: sel(el), placeholder: el.getAttribute("placeholder") || "" });
  }

  res.textColors = res.textColors.size;
  return res;
}

// Focus check: tab through the first stops and see whether focus is visible.
async function focusCheck(page, stops = 8) {
  const out = [];
  await page.evaluate(() => { document.activeElement && document.activeElement.blur && document.activeElement.blur(); window.scrollTo(0, 0); });
  for (let i = 0; i < stops; i++) {
    await page.keyboard.press("Tab");
    await page.waitForTimeout(60);
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const cs = getComputedStyle(el);
      const outline = cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0;
      const ring = cs.boxShadow && cs.boxShadow !== "none";
      const name = (el.innerText || el.getAttribute("aria-label") || el.getAttribute("placeholder") || el.tagName).trim().replace(/\s+/g, " ").slice(0, 40);
      return { tag: el.tagName.toLowerCase(), name, visible: outline || ring, outline: `${cs.outlineStyle} ${cs.outlineWidth}`, shadow: cs.boxShadow };
    });
    if (!info) break;
    out.push(info);
  }
  return out;
}

async function scrollThrough(page) {
  await page.evaluate(async () => {
    const step = Math.max(200, Math.floor(window.innerHeight * 0.8));
    const max = document.documentElement.scrollHeight;
    for (let y = 0; y < max; y += step) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 80)); }
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 200));
  });
}

// ---------- run ----------
const outDir = resolve(opt.out);
mkdirSync(outDir, { recursive: true });
const browser = await pw.chromium.launch().catch((e) => {
  console.error(`Could not launch Chromium: ${e.message.split("\n")[0]}\nRun: npx playwright install chromium  (or the --prefix ~/.cache/unslopify variant)`);
  process.exit(3);
});

const report = { generated: new Date().toISOString(), outDir, targets: [] };
const schemes = opt.dark ? ["light", "dark"] : ["light"];

for (const t of opt.targets) {
  let url;
  try { url = toUrl(t); } catch (e) { report.targets.push({ target: t, error: e.message }); continue; }
  const name = slug(t);
  const entry = { target: t, url, runs: [] };
  for (const scheme of schemes) {
    for (const w of opt.widths) {
      const mobile = w <= 480;
      const ctxt = await browser.newContext({ viewport: { width: w, height: heightFor(w) }, deviceScaleFactor: mobile ? 2 : 1, colorScheme: scheme, hasTouch: mobile, isMobile: mobile });
      const page = await ctxt.newPage();
      const consoleErrors = [];
      const failed = [];
      page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text().slice(0, 200)); });
      page.on("pageerror", (e) => consoleErrors.push(String(e.message || e).slice(0, 200)));
      page.on("requestfailed", (r) => failed.push(r.url().slice(-120)));
      page.on("response", (r) => { if (r.status() >= 400) failed.push(`${r.status()} ${r.url().slice(-110)}`); });
      const run = { width: w, scheme, shots: {} };
      try {
        await page.goto(url, { waitUntil: "load", timeout: 45000 });
        await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
        await page.waitForTimeout(opt.wait);
        // measure before scrolling: catches content hidden until scrolled
        const before = await page.evaluate(measure, { mobile });
        await scrollThrough(page);
        await page.waitForTimeout(250);
        const after = await page.evaluate(measure, { mobile });
        const suffix = `${w}${scheme === "dark" ? "-dark" : ""}`;
        const fold = join(outDir, `${name}-${suffix}-fold.png`);
        await page.screenshot({ path: fold, animations: "disabled" });
        run.shots.fold = show(fold);
        if (opt.full) {
          const full = join(outDir, `${name}-${suffix}.png`);
          await page.screenshot({ path: full, fullPage: true, animations: "disabled" });
          run.shots.full = show(full);
        }
        const focus = w === opt.widths[0] && scheme === "light" ? await focusCheck(page) : null;
        // content that was hidden before scrolling and visible after = scroll-reveal
        const afterHidden = new Set(after.hidden.map((h) => h.el + h.text));
        const revealOnScroll = before.hidden.filter((h) => !afterHidden.has(h.el + h.text) && h.top > heightFor(w));
        run.m = after;
        run.revealOnScroll = revealOnScroll;
        run.stillHidden = after.hidden.filter((h) => h.text.length > 2);
        run.focus = focus;
        run.consoleErrors = [...new Set(consoleErrors)].slice(0, 10);
        run.failedRequests = [...new Set(failed)].slice(0, 10);
      } catch (e) {
        run.error = e.message.split("\n")[0];
      }
      await ctxt.close();
      entry.runs.push(run);
    }
  }
  report.targets.push(entry);
}
await browser.close();

// ---------- findings ----------
function findingsFor(run) {
  const f = [];
  const m = run.m;
  if (!m) return f;
  const add = (level, msg, items) => f.push({ level, msg, items: items || [] });
  if (m.docWidth > m.width + 1) add("floor", `Horizontal overflow: page is ${m.docWidth}px wide in a ${m.width}px viewport`, m.overflow.map((o) => `${o.el} (+${o.by}px) "${o.text}"`));
  if (m.clipped.length) add("floor", `${m.clipped.length} text elements cut off or running off screen`, m.clipped.map((c) => `${c.el} (${c.by}px past the edge) "${c.text}"`));
  if (m.contrast.length) add("floor", `${m.contrast.length} text elements below contrast minimum`, m.contrast.sort((a, b) => a.ratio - b.ratio).slice(0, 8).map((c) => `${c.ratio}:1 (need ${c.need}) ${c.size} ${c.el} "${c.text}"`));
  if (m.smallText.length) add("floor", `${m.smallText.length} text elements under 12px`, m.smallText.slice(0, 6).map((s) => `${s.size} ${s.el} "${s.text}"`));
  const floorTaps = m.tapTargets.filter((t) => t.floor);
  if (floorTaps.length) add("floor", `${floorTaps.length} tap targets under 24px`, floorTaps.slice(0, 6).map((t) => `${t.w}×${t.h} ${t.el} "${t.text}"`));
  const smallTaps = m.tapTargets.filter((t) => !t.floor);
  if (smallTaps.length) add("craft", `${smallTaps.length} tap targets under 44px on touch`, smallTaps.slice(0, 6).map((t) => `${t.w}×${t.h} ${t.el} "${t.text}"`));
  if (m.imgBroken.length) add("floor", `${m.imgBroken.length} broken images`, m.imgBroken.map((i) => `${i.el} ${i.src}`));
  if (m.imgNoAlt.length) add("floor", `${m.imgNoAlt.length} images without alt`, m.imgNoAlt.slice(0, 6).map((i) => `${i.el} ${i.src}`));
  if (m.unlabeled.length) add("floor", `${m.unlabeled.length} form fields without a label`, m.unlabeled.slice(0, 6).map((u) => `${u.el}${u.placeholder ? ` placeholder="${u.placeholder}"` : ""}`));
  if (run.revealOnScroll && run.revealOnScroll.length) add("tell", `${run.revealOnScroll.length} text blocks invisible until scrolled (scroll-reveal animation)`, run.revealOnScroll.slice(0, 5).map((h) => `${h.el} "${h.text}"`));
  if (run.stillHidden && run.stillHidden.length > 2) add("craft", `${run.stillHidden.length} text blocks have opacity 0 even after scrolling`, run.stillHidden.slice(0, 5).map((h) => `${h.el} "${h.text}"`));
  const sizes = Object.keys(m.fontSizes).sort((a, b) => parseFloat(a) - parseFloat(b));
  if (sizes.length > 7) add("tell", `${sizes.length} distinct font sizes on screen (aim for 5–6)`, [sizes.join(", ")]);
  const fams = Object.keys(m.fontFamilies);
  if (fams.length > 3) add("craft", `${fams.length} font families rendered`, [fams.join(", ")]);
  if (run.focus) {
    const invisible = run.focus.filter((x) => !x.visible);
    if (!run.focus.length) add("craft", "Tab reached no focusable elements", []);
    else if (invisible.length) add("floor", `${invisible.length} of the first ${run.focus.length} tab stops show no outline or ring (check for another visible focus style)`, invisible.slice(0, 5).map((x) => `${x.tag} "${x.name}"`));
  }
  if (!m.title) add("craft", "Page has no <title>", []);
  if (!m.lang) add("craft", "<html> has no lang attribute", []);
  if (run.consoleErrors && run.consoleErrors.length) add("floor", `${run.consoleErrors.length} console errors`, run.consoleErrors.slice(0, 5));
  if (run.failedRequests && run.failedRequests.length) add("floor", `${run.failedRequests.length} failed requests`, run.failedRequests.slice(0, 5));
  if (m.contrastUnknown > 0) add("info", `${m.contrastUnknown} text elements sit on a gradient or image, so contrast wasn't measured. Check them by eye.`, []);
  return f;
}

for (const t of report.targets) for (const r of t.runs || []) {
  r.findings = findingsFor(r);
  if (r.m) {
    r.summary = { docWidth: r.m.docWidth, docHeight: r.m.docHeight, fontSizes: Object.keys(r.m.fontSizes).length, fontFamilies: Object.keys(r.m.fontFamilies), textColors: r.m.textColors };
  }
}
writeFileSync(join(outDir, "report.json"), JSON.stringify(report, (k, v) => (k === "m" ? undefined : v), 2));

if (opt.json) {
  process.stdout.write(JSON.stringify(report, (k, v) => (k === "m" ? undefined : v), 2) + "\n");
} else {
  const L = { floor: "FLOOR", tell: "TELL ", craft: "CRAFT", info: "INFO " };
  const lines = [];
  for (const t of report.targets) {
    lines.push(`\n${t.target}`);
    if (t.error) { lines.push(`  error: ${t.error}`); continue; }
    for (const r of t.runs) {
      lines.push(`  ${r.width}px ${r.scheme}${r.error ? `  error: ${r.error}` : ""}`);
      if (r.shots.full) lines.push(`    full: ${r.shots.full}`);
      if (r.shots.fold) lines.push(`    fold: ${r.shots.fold}`);
      if (!r.findings || !r.findings.length) { if (!r.error) lines.push("    no measured problems"); continue; }
      for (const f of r.findings.sort((a, b) => ["floor", "tell", "craft", "info"].indexOf(a.level) - ["floor", "tell", "craft", "info"].indexOf(b.level))) {
        lines.push(`    ${L[f.level]} ${f.msg}`);
        for (const it of f.items.slice(0, 6)) lines.push(`           ${it}`);
      }
    }
  }
  const all = report.targets.flatMap((t) => (t.runs || []).flatMap((r) => r.findings || []));
  const floors = all.filter((f) => f.level === "floor").length;
  lines.push(`\nReport: ${show(join(outDir, "report.json"))}`);
  lines.push(`${floors} floor problems. Fix those first, then open every screenshot and look at it (squint test, five-second test).`);
  process.stdout.write(`unslopify shoot: ${report.targets.length} target(s), widths ${opt.widths.join("/")}${opt.dark ? ", light+dark" : ""}` + lines.join("\n") + "\n");
}
