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

It also measures every icon that sits next to text (logos, buttons, badges,
search fields, inline checkmarks). It flags icons whose middle is off from the
middle of the letters, and saves a zoom sheet per width: 3x close-ups of each
pair with a red line at the icon's middle and a blue line at the letters' middle.

Options:
  --out <dir>         Output folder (default: .unslop/shots)
  --widths <list>     Comma-separated widths (default: 1440,768,390)
  --dark              Also capture with prefers-color-scheme: dark
  --wait <ms>         Extra wait after load (default: 600)
  --no-full           Only above-the-fold screenshots
  --no-zoom           Measure icon alignment but skip the zoom sheets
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
const opt = { out: ".unslop/shots", widths: [1440, 768, 390], dark: false, wait: 600, full: true, zoom: true, json: false, targets: [] };
const ZOOM = 3;
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--out") opt.out = argv[++i];
  else if (a === "--widths") opt.widths = argv[++i].split(",").map((n) => parseInt(n, 10)).filter(Boolean);
  else if (a === "--dark") opt.dark = true;
  else if (a === "--wait") opt.wait = parseInt(argv[++i], 10) || 0;
  else if (a === "--no-full") opt.full = false;
  else if (a === "--no-zoom") opt.zoom = false;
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

// Runs inside the page. Finds icons that sit next to text and measures how far
// the icon's middle is from the middle of the letters. People judge centering by
// the capitals (or by capitals and lowercase together when text starts
// lowercase), not by the text's box, which also holds empty space for tails like
// "y" and "g". So `items-center` can center the boxes and still look off.
async function alignPairs() {
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  const W = window.innerWidth;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const fontCache = new Map();
  function metrics(cs) {
    const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    if (fontCache.has(font)) return fontCache.get(font);
    ctx.font = font;
    const px = parseFloat((ctx.font.match(/([\d.]+)px/) || [])[1]);
    let m = null;
    if (Math.abs(px - parseFloat(cs.fontSize)) < 0.5) {
      const H = ctx.measureText("H");
      const x = ctx.measureText("x");
      m = { asc: H.fontBoundingBoxAscent, desc: H.fontBoundingBoxDescent, cap: H.actualBoundingBoxAscent, xh: x.actualBoundingBoxAscent };
      if (!(m.asc > 0 && m.cap > 0 && m.xh > 0)) m = null;
    }
    fontCache.set(font, m);
    return m;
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
  const visCache = new Map();
  function visible(el) {
    if (!el || el.nodeType !== 1) return false;
    if (visCache.has(el)) return visCache.get(el);
    const r = el.getBoundingClientRect();
    let ok = r.width > 2 && r.height > 2 && r.right > 0 && r.left < W;
    for (let n = el; ok && n && n.nodeType === 1; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.05) ok = false;
      else if (n === el && cs.clip && cs.clip !== "auto") ok = false; // sr-only
      else if (n !== el && n !== document.body && n !== document.documentElement && (cs.overflowX !== "visible" || cs.overflowY !== "visible")) {
        // mostly clipped by a parent: a hidden slide, tab or animation layer
        const pr = n.getBoundingClientRect();
        const ix = Math.min(r.right, pr.right) - Math.max(r.left, pr.left);
        const iy = Math.min(r.bottom, pr.bottom) - Math.max(r.top, pr.top);
        if (ix < r.width * 0.5 || iy < r.height * 0.5) ok = false;
      }
    }
    visCache.set(el, ok);
    return ok;
  }
  // visible text nodes inside el (not inside svg)
  function textNodes(el, limit = Infinity) {
    const out = [];
    if (el.nodeType === 3) return el.textContent.trim() && visible(el.parentElement) ? [el] : [];
    if (el.closest("svg")) return out;
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n && out.length < limit; n = tw.nextNode()) {
      if (!n.textContent.trim()) continue;
      const p = n.parentElement;
      if (!p || p.closest("svg, script, style, noscript, template") || !visible(p)) continue;
      out.push(n);
    }
    return out;
  }
  // client rects of a node or element contents, grouped into lines
  function lines(target) {
    const range = document.createRange();
    range.selectNodeContents(target);
    const rects = [...range.getClientRects()].filter((r) => r.width > 0.5 && r.height > 0.5);
    const out = [];
    for (const r of rects) {
      const l = out.find((o) => Math.min(o.bottom, r.bottom) - Math.max(o.top, r.top) > 0.5 * Math.min(o.bottom - o.top, r.height));
      if (l) { l.left = Math.min(l.left, r.left); l.right = Math.max(l.right, r.right); l.top = Math.min(l.top, r.top); l.bottom = Math.max(l.bottom, r.bottom); }
      else out.push({ top: r.top, bottom: r.bottom, left: r.left, right: r.right });
    }
    return out;
  }
  // the drawn part of an icon, not its box
  function ink(el) {
    const tag = el.tagName.toLowerCase();
    let parts = [];
    if (tag === "svg") parts = [...el.querySelectorAll("path, rect, circle, ellipse, line, polyline, polygon, use, text, image")];
    else if (tag !== "img") {
      const inner = el.querySelector("svg, img");
      if (inner && visible(inner)) return ink(inner);
      parts = [...el.querySelectorAll("*")].filter((c) => !c.children.length);
    }
    let box = null;
    for (const s of parts) {
      if (s.closest("defs, clipPath, mask, symbol, pattern, marker")) continue;
      const cs = getComputedStyle(s);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      if (s instanceof SVGElement && (cs.fill === "none" || cs.fillOpacity === "0") && (cs.stroke === "none" || parseFloat(cs.strokeWidth) === 0)) continue; // invisible helper shapes
      const r = s.getBoundingClientRect();
      if (!r.width && !r.height) continue;
      box = box
        ? { top: Math.min(box.top, r.top), bottom: Math.max(box.bottom, r.bottom), left: Math.min(box.left, r.left), right: Math.max(box.right, r.right) }
        : { top: r.top, bottom: r.bottom, left: r.left, right: r.right };
    }
    if (box) return box;
    const r = el.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, left: r.left, right: r.right };
  }
  // where the eye puts the middle of a line of text
  function letterMiddle(cs, line, text) {
    const m = metrics(cs);
    if (!m) return null;
    const baseline = line.top + (line.bottom - line.top - (m.asc + m.desc)) / 2 + m.asc;
    const caps = !/^\p{Ll}/u.test(text);
    const capMid = baseline - m.cap / 2;
    const xMid = baseline - m.xh / 2;
    return { y: caps ? capMid : (capMid + xMid) / 2, ref: caps ? "capitals" : "letters", fs: parseFloat(cs.fontSize) };
  }

  const units = [];
  const conts = [];
  const pairs = [];
  const seen = new Set();
  function record(kind, unit, iconBox, line, mid, text, container, textSide) {
    const ih = iconBox.bottom - iconBox.top;
    if (ih < 3 || ih > Math.max(2.2 * mid.fs, 28)) return; // avatars and illustrations are centered on purpose
    const iconY = (iconBox.top + iconBox.bottom) / 2;
    if (Math.abs(iconY - mid.y) > (line.bottom - line.top)) return; // not side by side
    const off = iconY - mid.y; // > 0: letters sit above the icon's middle
    const tol = Math.max(1.5, 0.07 * mid.fs);
    let left = Math.min(iconBox.left, line.left);
    let right = Math.max(iconBox.right, line.right);
    if (textSide === "after") right = Math.min(right, iconBox.right + 240);
    else if (textSide === "before") left = Math.max(left, iconBox.left - 240);
    else if (right - left > 480) { if (iconBox.left - left < right - iconBox.right) right = left + 480; else left = right - 480; }
    const top = Math.min(iconBox.top, line.top);
    const bottom = Math.max(iconBox.bottom, line.bottom);
    const pad = 8;
    const crop = { x: Math.floor(left - pad), y: Math.floor(top - pad), w: Math.ceil(right - left + 2 * pad), h: Math.min(140, Math.ceil(bottom - top + 2 * pad)) };
    const ur = unit.getBoundingClientRect();
    seen.add(unit);
    units.push(unit);
    conts.push(container);
    pairs.push({
      kind, el: sel(container), text: text.trim().replace(/\s+/g, " ").slice(0, 40), fontSize: +mid.fs.toFixed(1), ref: mid.ref,
      off: +off.toFixed(1), tol: +tol.toFixed(1), flagged: Math.abs(off) > tol,
      _i: units.length - 1,
      _rel: { x: crop.x - ur.left, y: crop.y - ur.top, w: crop.w, h: crop.h, iconY: iconY - crop.y, refY: mid.y - crop.y, px: (line.left + line.right) / 2 - crop.x, py: (line.top + line.bottom) / 2 - crop.y },
    });
  }

  const BAD = /^(INPUT|SELECT|TEXTAREA|IFRAME|VIDEO|CANVAS|BR|HR|SCRIPT|STYLE|TEMPLATE)$/;
  // 1. flex rows: an icon item next to a text item
  for (const c of document.body.querySelectorAll("*")) {
    if (pairs.length >= 300) break;
    if (c.closest("svg")) continue;
    const cs = getComputedStyle(c);
    if (!/flex/.test(cs.display) || /column/.test(cs.flexDirection) || !visible(c)) continue;
    const items = [];
    for (const n of c.childNodes) {
      if (n.nodeType === 3) { if (n.textContent.trim()) items.push({ kind: "text", node: n }); continue; }
      if (n.nodeType !== 1 || BAD.test(n.tagName)) continue;
      const ncs = getComputedStyle(n);
      if (ncs.display === "none" || ncs.position === "absolute" || ncs.position === "fixed") continue;
      if (n.tagName.toLowerCase() !== "svg" && textNodes(n, 1).length) items.push({ kind: "text", node: n });
      else items.push({ kind: "icon", el: n });
    }
    for (let i = 0; i + 1 < items.length; i++) {
      const a = items[i], b = items[i + 1];
      if (a.kind === b.kind) continue;
      const icon = a.kind === "icon" ? a.el : b.el;
      const txt = a.kind === "icon" ? b.node : a.node;
      if (seen.has(icon) || !visible(icon)) continue;
      const r = icon.getBoundingClientRect();
      if (r.height > 64 || r.width > 240) continue;
      const all = lines(txt);
      if (all.length !== 1) continue; // wrapped labels are centered as a block on purpose
      const nodes = textNodes(txt);
      const node = a.kind === "icon" ? nodes[0] : nodes[nodes.length - 1];
      if (!node) continue;
      const ln = lines(node)[0];
      if (!ln) continue;
      const mid = letterMiddle(getComputedStyle(node.parentElement), ln, node.textContent);
      if (!mid) continue;
      const box = ink(icon);
      const gap = a.kind === "icon" ? ln.left - box.right : box.left - ln.right;
      if (gap > Math.max(24, 1.5 * mid.fs)) continue; // far apart: not an icon and its label
      record("row", icon, box, ln, mid, txt.textContent || "", c, a.kind === "icon" ? "after" : "before");
    }
  }

  // climb from an svg/img to wrappers that hold only the icon
  function unitOf(icon) {
    let u = icon;
    for (let p = u.parentElement; p && p !== document.body && p.children.length === 1 && !textNodes(p, 1).length && p.getBoundingClientRect().height <= 64; p = p.parentElement) u = p;
    return u;
  }
  const icons = [...document.querySelectorAll("svg, img")].filter((e) => !(e.parentElement && e.parentElement.closest("svg")) && visible(e));

  // 2. inline icons inside running text, like a check after a name
  for (const icon of icons) {
    if (pairs.length >= 300) break;
    const u = unitOf(icon);
    if (seen.has(u) || !u.parentElement) continue;
    const ucs = getComputedStyle(u);
    if (!/^inline/.test(ucs.display) || ucs.position === "absolute" || ucs.position === "fixed") continue;
    if (/flex|grid/.test(getComputedStyle(u.parentElement).display)) continue;
    const sib = (dir) => {
      let s = dir < 0 ? u.previousSibling : u.nextSibling;
      while (s && s.nodeType === 3 && !s.textContent.trim()) s = dir < 0 ? s.previousSibling : s.nextSibling;
      if (!s || (s.nodeType === 1 && !/^inline/.test(getComputedStyle(s).display))) return null;
      const ns = textNodes(s);
      return ns.length ? (dir < 0 ? ns[ns.length - 1] : ns[0]) : null;
    };
    const box = ink(u);
    const r = u.getBoundingClientRect();
    if (r.height > 64) continue;
    for (const [dir, side] of [[-1, "before"], [1, "after"]]) {
      const node = sib(dir);
      if (!node) continue;
      const ls = lines(node);
      const cy = (box.top + box.bottom) / 2;
      const ln = ls.sort((p, q) => Math.abs((p.top + p.bottom) / 2 - cy) - Math.abs((q.top + q.bottom) / 2 - cy))[0];
      if (!ln) continue;
      const mid = letterMiddle(getComputedStyle(node.parentElement), ln, node.textContent);
      if (!mid) continue;
      record("inline", u, box, ln, mid, node.textContent, u.parentElement, side);
      break;
    }
  }

  // 3. icons drawn over a field, like a search icon or a select chevron
  for (const icon of icons) {
    if (pairs.length >= 300) break;
    const u = unitOf(icon);
    if (seen.has(u) || getComputedStyle(u).position !== "absolute") continue;
    const box = ink(u);
    const cx = (box.left + box.right) / 2, cy = (box.top + box.bottom) / 2;
    let field = null;
    for (let a = u.parentElement, d = 0; a && d < 3 && !field; a = a.parentElement, d++) {
      for (const f of a.querySelectorAll("input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=range]):not([type=color]), select")) {
        const fr = f.getBoundingClientRect();
        if (cx >= fr.left && cx <= fr.right && cy >= fr.top && cy <= fr.bottom) { field = f; break; }
      }
    }
    if (!field) continue;
    const fcs = getComputedStyle(field);
    const fr = field.getBoundingClientRect();
    const top = fr.top + parseFloat(fcs.borderTopWidth) + parseFloat(fcs.paddingTop);
    const bottom = fr.bottom - parseFloat(fcs.borderBottomWidth) - parseFloat(fcs.paddingBottom);
    const text = field.value || field.getAttribute("placeholder") || (field.selectedOptions && field.selectedOptions[0] ? field.selectedOptions[0].textContent : "") || "Text";
    const ln = { top, bottom, left: fr.left, right: fr.right };
    const mid = letterMiddle(fcs, ln, text.trim());
    if (!mid) continue;
    record("field", u, box, { ...ln, top: fr.top, bottom: fr.bottom }, mid, text, field, "field");
  }

  window.__unslopAlign = units;
  window.__unslopAlignC = conts;
  return pairs;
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

// Zoom sheet: 3x close-ups of each icon-and-text pair, with a red line at the
// icon's middle and a dashed blue line at the letters' middle. Full-page
// screenshots shrink a 20px logo so far that a 3px offset can't be seen.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
async function zoomSheets({ page, cdp, pairs, w, sheetCtx, base }) {
  const picked = [...pairs].sort((a, b) => (b.flagged - a.flagged) || (Math.abs(b.off) - Math.abs(a.off))).slice(0, 24);
  // Chrome renders the clip itself at 3x (sharp text), unlike upscaling a 1x screenshot.
  // Capture inside the viewport: capturing beyond it resizes the viewport and
  // moves layouts sized to the screen height.
  const items = [];
  for (const p of picked) {
    const clip = await page.evaluate(({ i, rel }) => {
      const el = window.__unslopAlign && window.__unslopAlign[i];
      if (!el || !el.isConnected) return null;
      el.scrollIntoView({ block: "center", inline: "nearest" });
      const r = el.getBoundingClientRect();
      // is the text on top, or covered by another layer?
      const c = window.__unslopAlignC[i];
      const vx = r.left + rel.x + rel.px, vy = r.top + rel.y + rel.py;
      if (vx >= 0 && vy >= 0 && vx < innerWidth && vy < innerHeight) {
        const hit = document.elementFromPoint(vx, vy);
        if (hit && c && !(c.contains(hit) || hit.contains(c))) return { covered: true };
      }
      const de = document.documentElement;
      // document coordinates at the current scroll
      const x = r.left + rel.x + scrollX, y = r.top + rel.y + scrollY;
      const cx = Math.max(0, x), cy = Math.max(0, y);
      const x2 = Math.min(de.scrollWidth, x + rel.w), y2 = Math.min(de.scrollHeight, y + rel.h);
      if (x2 - cx < 4 || y2 - cy < 4) return null;
      return { x: cx, y: cy, width: x2 - cx, height: y2 - cy, dy: cy - y };
    }, { i: p._i, rel: p._rel });
    if (!clip) continue;
    if (clip.covered) { p.hidden = true; continue; }
    let data;
    try {
      ({ data } = await cdp.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false, clip: { x: clip.x, y: clip.y, width: clip.width, height: clip.height, scale: ZOOM } }));
    } catch { continue; }
    items.push({ src: `data:image/png;base64,${data}`, cssW: clip.width, cssH: clip.height, iconY: p._rel.iconY - clip.dy, refY: p._rel.refY - clip.dy, p });
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  if (!items.length) return [];

  // Drop blank close-ups: the pair was mid-animation or hidden when captured.
  const sp = await sheetCtx.newPage();
  const spread = await sp.evaluate(async (srcs) => {
    const out = [];
    for (const src of srcs) {
      const img = new Image();
      img.src = src;
      await img.decode();
      const c = document.createElement("canvas");
      const w = (c.width = Math.min(img.width, 400));
      const h = (c.height = Math.max(1, Math.round((img.height * w) / img.width)));
      const g = c.getContext("2d");
      g.drawImage(img, 0, 0, w, h);
      const d = g.getImageData(0, 0, w, h).data;
      let n = 0, s = 0, s2 = 0;
      for (let i = 0; i < d.length; i += 8) { const l = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]; s += l; s2 += l * l; n++; }
      out.push(Math.sqrt(Math.max(0, s2 / n - (s / n) ** 2)));
    }
    return out;
  }, items.map((it) => it.src));
  const shown = items.filter((it, i) => {
    if (spread[i] >= 3) return true;
    it.p.hidden = true;
    return false;
  });
  if (!shown.length) { await sp.close(); return []; }

  const MAXW = 1160, MAXH = 1900;
  const sheets = [[]];
  let h = 0;
  for (const it of shown) {
    const k = Math.min(ZOOM, MAXW / it.cssW); // display px per CSS px of the crop
    Object.assign(it, { k, dw: it.cssW * k, dh: it.cssH * k });
    if (h + it.dh + 44 > MAXH && sheets[sheets.length - 1].length) { sheets.push([]); h = 0; }
    sheets[sheets.length - 1].push(it);
    h += it.dh + 44;
  }
  const files = [];
  for (let s = 0; s < sheets.length; s++) {
    const blocks = sheets[s].map((it) => {
      const p = it.p;
      const verdict = p.flagged
        ? `<b class="bad">Off by ${Math.abs(p.off)}px:</b> the ${p.ref} sit ${p.off > 0 ? "above" : "below"} the icon's middle (limit ${p.tol}px)`
        : `<b class="ok">OK</b> (${p.off}px)`;
      return `<figure><figcaption>${verdict} &nbsp;·&nbsp; ${esc(p.el)} &nbsp;"${esc(p.text)}" ${p.fontSize}px</figcaption>
<div class="crop" style="width:${it.dw}px;height:${it.dh}px"><img src="${it.src}" width="${it.dw}" height="${it.dh}">
<i class="icon" style="top:${(it.iconY * it.k).toFixed(1)}px"></i><i class="ref" style="top:${(it.refY * it.k).toFixed(1)}px"></i></div></figure>`;
    }).join("\n");
    const html = `<!doctype html><meta charset="utf-8"><style>
 body{margin:0;padding:16px 20px;font:13px/1.4 -apple-system,system-ui,sans-serif;color:#222;background:#f4f4f2}
 header{margin-bottom:14px} figure{margin:0 0 14px} figcaption{margin-bottom:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:1160px}
 .crop{position:relative;outline:1px solid #ccc;background:#fff} .crop img{display:block}
 .crop i{position:absolute;left:0;right:0;height:0} .icon{border-top:1px solid rgba(230,0,0,.85)} .ref{border-top:1px dashed rgba(0,90,255,.95)}
 .bad{color:#b00000} .ok{color:#0a6b2e}
</style><header><b>Icon and text alignment, ${w}px wide, ${ZOOM}x zoom${sheets.length > 1 ? `, sheet ${s + 1} of ${sheets.length}` : ""}.</b>
Red line: middle of the icon. Dashed blue line: middle of the capitals (or of capitals and lowercase together, for text that starts lowercase). Problems come first. A close-up that looks shifted or cut off was moving (an animation) when captured: check that spot in the full screenshot.</header>
${blocks}`;
    await sp.setViewportSize({ width: 1200, height: 800 });
    await sp.setContent(html, { waitUntil: "load" });
    const file = `${base}-align${sheets.length > 1 ? `-${s + 1}` : ""}.png`;
    await sp.screenshot({ path: file, fullPage: true });
    files.push(file);
  }
  await sp.close();
  return files;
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
let sheetCtx = null;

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
        // icon and text alignment (light scheme only: it doesn't change with the theme)
        if (scheme === "light") {
          try {
            await page.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); window.scrollTo(0, 0); });
            // freeze CSS animations so measuring and capturing see the same frame
            const cdp = await ctxt.newCDPSession(page);
            await cdp.send("Animation.enable").catch(() => {});
            await cdp.send("Animation.setPlaybackRate", { playbackRate: 0 }).catch(() => {});
            await page.waitForTimeout(100);
            run.align = await page.evaluate(alignPairs);
            if (opt.zoom && run.align.length) {
              sheetCtx = sheetCtx || await browser.newContext({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 1 });
              run.shots.zoom = (await zoomSheets({ page, cdp, pairs: run.align, w, sheetCtx, base: join(outDir, `${name}-${suffix}`) })).map(show);
              run.align = run.align.filter((p) => !p.hidden); // covered by another layer: not what people see
            }
          } catch (e) {
            run.alignError = e.message.split("\n")[0];
          }
        }
      } catch (e) {
        run.error = e.message.split("\n")[0];
      }
      await ctxt.close();
      entry.runs.push(run);
    }
  }
  report.targets.push(entry);
}
if (sheetCtx) await sheetCtx.close();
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
  if (run.align) {
    const off = run.align.filter((p) => p.flagged).sort((a, b) => Math.abs(b.off) - Math.abs(a.off));
    if (off.length) add("craft", `${off.length} of ${run.align.length} icons sit off-center from the text next to them${run.shots.zoom ? " (see the zoom sheet)" : ""}`, off.slice(0, 6).map((p) => `${Math.abs(p.off)}px: the ${p.ref} sit ${p.off > 0 ? "above" : "below"} the icon's middle. ${p.el} "${p.text}" (${p.fontSize}px)`));
  }
  if (run.alignError) add("info", `Icon alignment check failed: ${run.alignError}`, []);
  if (m.contrastUnknown > 0) add("info", `${m.contrastUnknown} text elements sit on a gradient or image, so contrast wasn't measured. Check them by eye.`, []);
  return f;
}

for (const t of report.targets) for (const r of t.runs || []) {
  r.findings = findingsFor(r);
  if (r.m) {
    r.summary = { docWidth: r.m.docWidth, docHeight: r.m.docHeight, fontSizes: Object.keys(r.m.fontSizes).length, fontFamilies: Object.keys(r.m.fontFamilies), textColors: r.m.textColors };
  }
}
const replacer = (k, v) => (k === "m" || k.startsWith("_") ? undefined : v);
writeFileSync(join(outDir, "report.json"), JSON.stringify(report, replacer, 2));

if (opt.json) {
  process.stdout.write(JSON.stringify(report, replacer, 2) + "\n");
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
      for (const z of r.shots.zoom || []) lines.push(`    zoom: ${z}`);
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
  if (report.targets.some((t) => (t.runs || []).some((r) => r.shots && r.shots.zoom))) lines.push("Open the zoom sheets too. Check that the icons look centered on the letters, even where the measurement says OK.");
  process.stdout.write(`unslopify shoot: ${report.targets.length} target(s), widths ${opt.widths.join("/")}${opt.dark ? ", light+dark" : ""}` + lines.join("\n") + "\n");
}
