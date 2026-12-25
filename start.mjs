// See the loop go around.
//   node start.mjs                                        free: plays back a real page from our test
//   node start.mjs --budget 1 "Build a one-page website for a bakery"     a real AI; it stops when the money is gone
import fs from "node:fs";
import { parseArgs } from "node:util";
import { checkLinks } from "./check-links.mjs";
import { loop } from "./small-loop.mjs";

const { values, positionals } = parseArgs({ allowPositionals: true, options: { budget: { type: "string" }, model: { type: "string", default: "claude-sonnet-5-6" } } });
const END = "One HTML file with its CSS and JavaScript inside. Answer with one code block that holds the whole file.";
let ask, ai, request = positionals.join(" ");

if (values.budget) {
  if (!(Number(values.budget) > 0) || !request) { console.error('Say how much it may spend, and what to build: node start.mjs --budget 1 "Build a one-page website for a bakery"'); process.exit(1); }
  ai = (await import("./ai.mjs")).realAi({ budget: Number(values.budget) }); const { make } = ai.view(ai.newMeter());
  ask = (chat) => make({ model: values.model, messages: chat });
} else {
  request = "Playback: the bakery page"; let turn = 0; // the first draft, then the repaired page, both saved from our test
  ask = async () => { const text = "```html\n" + fs.readFileSync(`${import.meta.dirname}/the-test/pages/bread-class-5-${[0, 2][turn++]}.html`, "utf8") + "\n```"; return { text, content: text }; };
}

let look = 0; // Here is the one line to change for your own work: put your check behind the word "check".
const check = async (work) => { const problems = await checkLinks(work); console.log(`Look ${++look}: ${problems.length ? problems.length + " problems\n  - " + problems.join("\n  - ") : "nothing is wrong"}`); return problems; };

const result = await loop({ ask, check, request: `${request}\n\n${END}` });
fs.writeFileSync("result.html", result.work);
console.log(result.done ? "Done." : "Not done. Now a person decides.", "The page is in result.html.", ai ? `Spent $${ai.meter.dollars.toFixed(2)}.` : "This was a playback, no AI was called.");
