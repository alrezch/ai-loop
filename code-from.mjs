// Takes the code out of the AI's answer: the last code block, or the whole text if there is none.
export const codeFrom = (text) => { const all = [...text.matchAll(/```(?:\w+)?\s*\n([\s\S]*?)```/g)]; return (all.length ? all.at(-1)[1] : text).replace(/^\s*export\s+(default\s+)?/gm, "").trim(); };
