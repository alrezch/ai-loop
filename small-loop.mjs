// The whole loop: build, check, send back, repair, stop. Everything else in this folder is around it.
import { codeFrom } from "./code-from.mjs";

export async function loop({ ask, check, request, looks = 3 }) {
  const chat = [{ role: "user", content: request }];
  for (let look = 1; look <= looks; look++) {
    const answer = await ask(chat); // ask the AI: build, or repair
    chat.push({ role: "assistant", content: answer.content }); // save the answer
    const work = codeFrom(answer.text);
    const problems = await check(work); // check the work
    if (problems.length === 0) return { done: true, look, work }; // nothing is wrong: stop
    if (look === looks) return { done: false, look, work, problems }; // last look: stop, a person decides
    chat.push({ role: "user", content: sendBack(problems) }); // send the problems back
  }
}

export const sendBack = (problems) => `The check found this:
${problems.map((p) => `- ${p}`).join("\n")}

Fix only this. Keep everything else as it is. Answer with one code block that holds the whole file.`;
