// Free: no real AI is called. npm test
import assert from "node:assert/strict";
import fs from "node:fs";
import { after, test } from "node:test";
import { realAi } from "./ai.mjs";
import { closeBrowser } from "./browser.mjs";
import { checkEmail } from "./check-email.mjs";
import { checkLinks } from "./check-links.mjs";
import { codeFrom } from "./code-from.mjs";
import { loop } from "./small-loop.mjs";
import { build, prompts, SEVEN, table } from "./the-test/bar.mjs";
import { pages, reference } from "./the-test/pages.mjs";

after(closeBrowser);
const say = (t) => ({ text: "```\n" + t + "\n```", content: t }), saved = (f) => fs.readFileSync(`${import.meta.dirname}/the-test/pages/${f}.html`, "utf8");

// The loop
test("it stops at the first look when nothing is wrong", async () => {
  let asked = 0; const r = await loop({ request: "x", ask: async () => (asked++, say("good")), check: async () => [] });
  assert.deepEqual([asked, r.done, r.look], [1, true, 1]);
});
test("it stops after three looks and two repairs, and says it is not done", async () => {
  let asked = 0; const r = await loop({ request: "x", ask: async () => (asked++, say("bad")), check: async () => ["no"] });
  assert.deepEqual([asked, r.done, r.look, r.problems], [3, false, 3, ["no"]]);
});
test("the chat only grows, and the AI gets the measured problem", async () => {
  const seen = []; await loop({ request: "x", ask: async (c) => (seen.push(structuredClone(c)), say("a")), check: async () => (seen.length < 2 ? ["25, not 44"] : []) });
  assert.deepEqual(seen.map((c) => c.length), [1, 3]); assert.deepEqual(seen[1][0], seen[0][0]); assert.match(seen[1][2].content, /25, not 44/);
});
test("the code is read from the last code block", () => assert.equal(codeFrom("a\n```js\none\n```\nb\n```html\n<p>two</p>\n```"), "<p>two</p>"));
test("the budget stops the run, and a declined answer is an error", async () => {
  const reply = (stop_reason) => ({ messages: { stream: () => ({ finalMessage: async () => ({ stop_reason, content: [{ type: "text", text: "hi" }], usage: { input_tokens: 1000, output_tokens: 100000 } }) }) } }), call = { model: "claude-sonnet-5-6", messages: [] };
  const ai = realAi({ budget: 1, client: reply("end_turn") }), v = ai.view(ai.newMeter()); await v.make(call); assert.equal(ai.meter.dollars, 1.002);
  await assert.rejects(v.make(call), /Budget/); const no = realAi({ budget: 1, client: reply("refusal") }); await assert.rejects(no.view(no.newMeter()).make(call), /refusal/);
});

// The small checks
test("the link check sees the small link, and is quiet on the repaired page", async () => {
  const [before, afterwards] = await Promise.all([0, 2].map((w) => checkLinks(saved(`bread-class-5-${w}`))));
  assert.match(before[0], /"Saturday dates" is 25 pixels tall on a 375 pixel screen/); assert.deepEqual(afterwards, []);
});
test("the email check", () => {
  assert.deepEqual(checkEmail("Yes, it is $24 until 31 January."), []);
  assert.equal(checkEmail(`${"word ".repeat(121)} $24 refund`).length, 3);
});

// The big check. First: a good page is left alone. Then the same page, broken in twelve ways, one at a time.
const P = pages[0], good = reference(P), css = (x) => good.replace("</style>", `${x}</style>`), wrong = async (html) => (await P.score(html)).filter((r) => !r.ok).map((r) => r.rule);
test("a good page is left alone", async () => { for (const p of pages) assert.deepEqual((await p.score(reference(p))).filter((r) => !r.ok), []); });
for (const [rule, name, html] of [
  [1, "missing text", good.replace("Four hours", "")], [2, "sideways scroll only below 360", css("@media(max-width:360px){table{width:400px}}")], [2, "sideways scroll hidden in the middle", css("@media(min-width:700px) and (max-width:800px){table{width:900px}}")],
  [3, "grey on white", css("h2{color:#aaa}")], [4, "small text", css("h3{font-size:12px}")], [5, "thin link", css("a.m{min-height:20px}")], [6, "button under the fold", css("h1{margin-top:560px}")],
  [7, "points under the fold", css("#three{margin-top:700px}")], [8, "tall headline", css("@media(max-width:340px){h1{font-size:60px}}")], [9, "long lines", css("p{max-width:none}")], [10, "long page", css("section{margin-top:900px}")], [11, "words that need JavaScript", good.replace('lang="en"', 'lang="en" class="js"')],
]) test(`the check notices: ${name}`, async () => { assert.notEqual(html, good); assert.ok((await wrong(html)).includes(rule)); });
test("it is not too strict: a link in a sentence and a control that needs JavaScript are fine", async () => {
  const html = good.replace('<ul id', '<button hidden style="min-height:44px">Stop the engine</button><p>You can also <a href="#t">send us an email</a> whenever you like.</p><ul id'); assert.deepEqual(await wrong(html), []);
});

// The test with thirty pages
test("the four ways differ only in the written rules, and both checks start from the same page", async () => {
  const seen = []; let n = 0; await build({ make: async ({ messages }) => { seen.push(messages.map((m) => m.content)); return { content: `answer ${n++}`, text: "```html\n<p>x</p>\n```" }; } }, P, "any");
  const has = (t) => /44 pixels/.test(t); assert.deepEqual(seen.map((m) => m.map(has)), [[false], [true], [false, false, false], [false, false, true]]); assert.deepEqual(seen[2].slice(0, 2), seen[3].slice(0, 2));
  assert.equal(prompts(P).withRules.split("Rules:\n")[1].match(/^- /gm).length, SEVEN.length);
});
test("our numbers, counted again from the saved rows", () => {
  const rows = fs.readFileSync(`${import.meta.dirname}/the-test/rows.jsonl`, "utf8").trim().split("\n").map((l) => JSON.parse(l));
  assert.deepEqual(table(rows).map((r) => [r["every rule met"], r.of]), [[3, 30], [2, 30], [25, 30], [30, 30]]);
});
