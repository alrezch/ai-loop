// The real models. Every call is counted in tokens and dollars, and the run stops at the budget.
import Anthropic from "@anthropic-ai/sdk";

// Dollars per million tokens, Claude API list prices, December 2026.
export const PRICES = { "claude-sonnet-5-6": [2, 10], "claude-opus-5-6": [4, 20], "claude-haiku-5-5": [0.1, 0.5] };
export const cost = (model, input, output) => (input * PRICES[model][0] + output * PRICES[model][1]) / 1e6;
const VERDICT = { type: "json_schema", schema: { type: "object", properties: { pass: { type: "boolean" }, problems: { type: "array", items: { type: "string" } } }, required: ["pass", "problems"], additionalProperties: false } };

export function realAi({ budget, effort = "medium", client = new Anthropic() }) {
  const meter = { calls: 0, input: 0, output: 0, dollars: 0 };
  // Each arm of the test counts its own cost, so calls are made through a view with its own meter.
  const view = (own) => {
    async function call(params) {
      if (meter.dollars >= budget) throw new Error(`Budget of $${budget} reached`);
      // No fallback model: if a model declines, we want to know, not to test another one by accident.
      const r = await client.messages.stream({ max_tokens: 32000, ...params, output_config: { effort, ...params.output_config } }).finalMessage();
      const u = r.usage, input = u.input_tokens + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0);
      for (const m of [meter, own]) { m.calls++; m.input += input; m.output += u.output_tokens; m.dollars += cost(params.model, input, u.output_tokens); }
      if (r.stop_reason !== "end_turn") throw new Error(`${params.model} stopped: ${r.stop_reason}`);
      return { content: r.content, text: r.content.filter((b) => b.type === "text").map((b) => b.text).join("") };
    }
    return { make: call, review: async (p) => { const v = JSON.parse((await call({ ...p, output_config: { format: VERDICT } })).text); return { pass: v.pass && !v.problems.length, problems: v.problems.length ? v.problems : v.pass ? [] : ["The reviewer said it is not right, but gave no reason."] }; } };
  };
  return { meter, view, newMeter: () => ({ calls: 0, input: 0, output: 0, dollars: 0 }) };
}
