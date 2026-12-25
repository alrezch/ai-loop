// The same pages with the softer limits: links of 24 pixels (the WCAG AA minimum size) and text of 12 pixels.
import fs from "node:fs"; import { chromium } from "playwright-core";
const dir = process.argv[2], b = await chromium.launch({ channel: "chrome" }), files = fs.readdirSync(dir).filter((f) => f.endsWith(".html")), n = {}; 
await Promise.all([0, 1, 2, 3].map(async () => { const p = await (await b.newContext({ viewport: { width: 375, height: 667 } })).newPage(); while (files.length) { const f = files.shift(), way = f.match(/-(\d)\.html/)[1]; await p.setContent(fs.readFileSync(`${dir}/${f}`, "utf8"));
  const r = await p.evaluate(() => ({ link: [...document.querySelectorAll("a,button")].filter((e) => { const q = e.closest("p"), r = e.getBoundingClientRect(); return !(q && q.textContent.trim().length > e.textContent.trim().length + 10) && r.width && r.height && (r.height < 23.5 || r.width < 23.5); }).length > 0, text: [...document.querySelectorAll("body *")].some((e) => [...e.childNodes].some((c) => c.nodeType === 3 && c.data.trim()) && e.getBoundingClientRect().width && !e.closest("script,style,noscript") && parseFloat(getComputedStyle(e).fontSize) < 11.99) }));
  const x = (n[way] ??= { pages: 0, "link under 24": 0, "text under 12": 0 }); x.pages++; x["link under 24"] += r.link; x["text under 12"] += r.text; } }));
console.table(n); await b.close();
