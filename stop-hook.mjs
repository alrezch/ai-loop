// Claude Code runs this when the agent wants to finish. Exit code 2 means: not yet, read this and go on.
// The settings that call it are in settings.example.json. Copy them to .claude/settings.json in your project.
import fs from "node:fs";
import { checkLinks } from "./check-links.mjs";

const problems = await checkLinks(fs.readFileSync("index.html", "utf8"));
if (problems.length) {
  console.error(`The check found this:\n- ${problems.join("\n- ")}\nFix only this.`); // the agent reads this
  process.exit(2); // it may not stop yet
}
