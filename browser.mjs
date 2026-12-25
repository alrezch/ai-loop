// The ruler. It opens the page in a real Chrome and measures. It has no opinion.
import fs from "node:fs";
import { createRequire } from "node:module";
import { chromium } from "playwright-core";

const axe = fs.readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const HEIGHT = { 320: 568, 375: 667, 768: 1024, 1024: 768, 1440: 900 };
let browser; const chrome = () => (browser ??= chromium.launch({ channel: "chrome" }));
export const closeBrowser = async () => { if (browser) await (await browser).close(); browser = undefined; };

async function open(html, width, js, work) {
  const context = await (await chrome()).newContext({ viewport: { width, height: HEIGHT[width] }, javaScriptEnabled: js, offline: true, bypassCSP: true });
  try {
    const page = await context.newPage(); await page.route("**/*", (r) => r.abort());
    page.setDefaultTimeout(15000); await page.setContent(html, { waitUntil: "load" }); await page.waitForTimeout(150);
    return await work(page);
  } finally { await context.close(); }
}
/** Scrolls down like a visitor so that everything has faded in, then back to the top. */
async function scrollThrough(page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight), step = page.viewportSize().height / 2;
  for (let y = 0; y <= Math.min(h, 12000); y += step) { await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y); await page.waitForTimeout(60); }
  await page.waitForTimeout(900); await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" })); await page.waitForTimeout(100);
}

function inPage() {
  const show = (e) => `"${(e.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40)}"`, H = innerHeight, W = document.documentElement.clientWidth;
  const texts = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const n = w.currentNode; if (n.data.trim() && !n.parentElement.closest("script,style,noscript,template")) texts.push(n); }
  const box = (n) => { const r = document.createRange(); r.selectNodeContents(n); return r; };
  // The hidden attribute is a choice, for example a button that only works with JavaScript. That is not a lost word.
  const hidden = texts.filter((n) => !n.parentElement.closest("[hidden]")).filter((n) => { const r = box(n).getBoundingClientRect(); if (!r.width || !r.height) return true; let o = 1; for (let e = n.parentElement; e; e = e.parentElement) { const s = getComputedStyle(e); o *= Number(s.opacity); if (s.visibility === "hidden" && e === n.parentElement) return true; } return o < 0.5; }).map((n) => show(n.parentElement));
  const lines = (n) => { const m = new Map(), r = document.createRange(); const t = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); while (t.nextNode()) for (let i = 0; i < t.currentNode.data.length; i++) { r.setStart(t.currentNode, i); r.setEnd(t.currentNode, i + 1); const b = r.getBoundingClientRect(); if (b.width) { const k = [...m.keys()].find((y) => Math.abs(y - b.bottom) < b.height / 2) ?? b.bottom; m.set(k, (m.get(k) ?? "") + t.currentNode.data[i]); } } return [...m.values()].map((s) => s.trim()).filter(Boolean); };
  const whole = (id) => { const e = document.getElementById(id); if (!e) return `there is no element with id="${id}"`; const r = e.getBoundingClientRect(); return r.height && r.top >= 0 && r.bottom <= H + 0.5 && r.left >= -0.5 && r.right <= W + 0.5 ? null : `it ends at ${Math.round(r.bottom)} pixels, but the screen ends at ${H}`; };
  const h1 = document.querySelector("h1"), scroll = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
  return {
    text: document.body.textContent.replace(/\s+/g, " "), hidden, sideways: scroll > W + 1 ? scroll : 0,
    small: texts.filter((n) => box(n).getBoundingClientRect().width && parseFloat(getComputedStyle(n.parentElement).fontSize) < 13.99).map((n) => `${show(n.parentElement)} is ${parseFloat(getComputedStyle(n.parentElement).fontSize)} pixels`),
    // A link inside a sentence cannot be 44 pixels tall, so it is left out.
    targets: [...document.querySelectorAll("a,button")].filter((e) => { const p = e.closest("p"); return !(p && p.textContent.trim().length > e.textContent.trim().length + 10); }).map((e) => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width && r.height && (r.width < 43.5 || r.height < 43.5)).map(([e, r]) => `${show(e)} is ${Math.round(r.width)} by ${Math.round(r.height)} pixels`),
    button: whole("main-button"), three: whole("three"), h1: h1 ? lines(h1).length : 0,
    long: [...document.querySelectorAll("p")].flatMap(lines).filter((l) => l.length > 75).map((l) => `a line has ${l.length} characters`), height: document.documentElement.scrollHeight,
  };
}

/** One result per rule: right or wrong, and what was measured. */
export async function measure(html, copy, widths) {
  const bad = Object.fromEntries(Array.from({ length: 11 }, (_, i) => [i + 1, []])), fail = (rule, text) => bad[rule].push(text);
  try {
    await Promise.all(widths.flatMap((width) => [
      open(html, width, true, async (page) => {
        const at = `at ${width} pixels wide`, first = await page.evaluate(inPage);
        if (width === 375 && first.button) fail(6, `main button ${at}: ${first.button}`);
        if (width === 1440 && first.three) fail(7, `three points ${at}: ${first.three}`);
        await scrollThrough(page); const m = await page.evaluate(inPage);
        if (width === widths[0]) { const flat = (s) => s.replace(/\s+/g, "").toLowerCase(), all = flat(m.text), missing = copy.filter((c) => !all.includes(flat(c))); if (missing.length) fail(1, `missing: "${missing[0]}"`); }
        if (m.sideways) fail(2, `the page is ${m.sideways} pixels wide ${at}`);
        if (m.small.length) fail(4, `${m.small[0]} ${at}`); if (m.targets.length) fail(5, `${m.targets[0]} ${at}`);
        // The check has no 320 screen, so it reads the headline on the narrowest screen it has.
        if (width === widths[0] && (m.h1 < 1 || m.h1 > 4)) fail(8, `the headline takes ${m.h1} lines ${at}`);
        if (m.long.length) fail(9, `${m.long[0]} ${at}`); if (width === 375 && m.height > 2400) fail(10, `the page is ${m.height} pixels tall ${at}`);
        await page.evaluate(axe); const v = await page.evaluate(async () => (await axe.run(document, { runOnly: ["color-contrast"] })).violations.flatMap((x) => x.nodes).map((n) => `"${document.querySelector(n.target[0])?.textContent.trim().slice(0, 40)}" has contrast ${n.any[0]?.data?.contrastRatio}, needs ${n.any[0]?.data?.expectedContrastRatio}`));
        if (v.length) fail(3, `${v[0]} ${at}`);
      }),
      open(html, width, false, async (page) => { const m = await page.evaluate(inPage); if (m.hidden.length) fail(11, `without JavaScript, ${m.hidden[0]} is hidden ${at(width)}`); }),
    ]));
  } catch (e) { for (const r in bad) if (!bad[r].length) fail(r, `could not be measured: ${String(e.message).split("\n")[0]}`); }
  return Object.entries(bad).map(([rule, b]) => ({ rule: Number(rule), name: `rule ${rule}`, ok: !b.length, got: b.join("; ") }));
}
const at = (w) => `at ${w} pixels wide`;

/** What a judge with eyes gets: the whole page on a phone, and the first screen on a laptop. */
export const shots = (html) => Promise.all([
  open(html, 375, true, async (p) => { await scrollThrough(p); return p.screenshot({ type: "jpeg", quality: 80, fullPage: true, clip: { x: 0, y: 0, width: 375, height: Math.min(6000, await p.evaluate(() => document.documentElement.scrollHeight)) } }); }),
  open(html, 1440, true, async (p) => { await p.waitForTimeout(1000); return p.screenshot({ type: "jpeg", quality: 80 }); }),
]).then((a) => a.map((b) => b.toString("base64")));
