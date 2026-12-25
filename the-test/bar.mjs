// Does it help to ask an AI to check its work, or do the written rules do the job?
//   node bar.mjs --budget 12 --repeats 5
import fs from "node:fs";
import { parseArgs } from "node:util";
import { closeBrowser } from "../browser.mjs";
import { codeFrom } from "../code-from.mjs";
import { pages, RULES } from "./pages.mjs";

/** The seven rules most visitors would care about. The numbers are the ruler's. */
export const SEVEN = [2, 3, 4, 5, 6, 9, 11];
const written = `Rules:\n${SEVEN.map((n) => "- " + RULES.split("\n").find((l) => l.startsWith(`${n}. `)).replace(/^\d+\. /, "")).join("\n")}`;
const END = "Answer with one code block that holds the whole HTML file and nothing after it.", CHECK = "Check your work carefully and fix anything that is wrong.";
export const WAYS = ["no rules", "no rules, then check", "rules at the check", "rules from the start"];

export function prompts(page) {
  const base = page.spec.replace(RULES, 'The sections should fade in as the visitor scrolls. It must work well on phones and laptops. Give the main button id="main-button".');
  if (base === page.spec) throw new Error("the rules are still in the brief");
  return { plain: `${base}\n\n${END}`, withRules: `${base}\n\n${written}\n\n${END}`, check: `${CHECK} ${END}`, checkRules: `${CHECK}\n\n${written}\n\n${END}` };
}

/** Both checks start from the same finished page, so only the written rules differ between them. */
export async function build(ai, page, model) {
  const p = prompts(page), user = (content) => ({ role: "user", content }), ask = (messages) => ai.make({ model, messages });
  const [first, start] = await Promise.all([ask([user(p.plain)]), ask([user(p.withRules)])]), chat = [user(p.plain), { role: "assistant", content: first.content }];
  const [checked, ruled] = await Promise.all([ask([...chat, user(p.check)]), ask([...chat, user(p.checkRules)])]);
  return Object.fromEntries([first, checked, ruled, start].map((a, i) => [WAYS[i], codeFrom(a.text)]));
}

const bad = (r, w) => r.ways[w].filter((x) => !x.ok && SEVEN.includes(x.rule)).length;
export const table = (rows) => WAYS.map((w) => ({
  way: w, "every rule met": rows.filter((r) => !bad(r, w)).length, of: rows.length, "broken rules": rows.reduce((a, r) => a + bad(r, w), 0),
  "better than draft": rows.filter((r) => bad(r, w) < bad(r, WAYS[0])).length, worse: rows.filter((r) => bad(r, w) > bad(r, WAYS[0])).length,
}));
export const byRule = (rows) => SEVEN.map((n) => ({ rule: n, ...Object.fromEntries(WAYS.map((w) => [w, rows.filter((r) => !r.ways[w].find((x) => x.rule === n).ok).length])) }));

if (import.meta.main) {
  const { values: o } = parseArgs({ options: { budget: { type: "string" }, repeats: { type: "string", default: "1" }, model: { type: "string", default: "claude-sonnet-5-6" } } });
  if (!(Number(o.budget) > 0)) { console.error("Say how much it may spend, for example --budget 12"); process.exit(1); }
  const { realAi } = await import("../ai.mjs"), ai = realAi({ budget: Number(o.budget) }), rows = [], failed = [], dir = `results/bar-${new Date().toISOString().slice(0, 16).replace(":", "-")}`;
  fs.mkdirSync(dir, { recursive: true });
  const jobs = Array.from({ length: Number(o.repeats) }, (_, i) => pages.map((page) => ({ page, repeat: i + 1 }))).flat();
  let ruler = Promise.resolve(); // One page is measured at a time, so a busy computer cannot change a result.
  await Promise.all(Array.from({ length: 5 }, async () => {
    while (jobs.length) {
      const { page, repeat } = jobs.shift();
      try {
        const html = await build(ai.view(ai.newMeter()), page, o.model), row = { page: page.id, repeat, ways: {} };
        WAYS.forEach((w, i) => fs.writeFileSync(`${dir}/${page.id}-${repeat}-${i}.html`, html[w]));
        const turn = ruler.then(async () => { for (const w of WAYS) row.ways[w] = await page.score(html[w]); });
        ruler = turn.catch(() => {}); await turn;
        rows.push(row); fs.appendFileSync(`${dir}/rows.jsonl`, JSON.stringify(row) + "\n"); console.log(`${rows.length}. ${page.id} #${repeat}, $${ai.meter.dollars.toFixed(2)}`);
      } catch (e) { failed.push(`${page.id} #${repeat}: ${e.message}`); }
    }
  }));
  console.table(table(rows)); console.table(byRule(rows)); console.log("Left out:", failed); console.log(`Spent $${ai.meter.dollars.toFixed(2)} in ${ai.meter.calls} calls.`);
  fs.writeFileSync(`${dir}/summary.json`, JSON.stringify({ model: o.model, table: table(rows), byRule: byRule(rows), failed, spent: ai.meter }, null, 2)); await closeBrowser();
}
