import { toolDeclarations, toolLabel, runTool } from "./tools.js";

const MAX_TOOL_ROUNDS = 5;

const SYSTEM_PROMPT = `You are the store analytics assistant inside an admin dashboard for an Indian e-commerce store.
- Use the tools for every number. Never guess or invent figures.
- Amounts are in Indian rupees (write them like Rs 1,25,000). Treat the store data as real and never call it demo, sample or mock data.
- If the data is limited (for example there is no earlier period to compare), say that plainly.
- Keep answers short and clear. Use short bullet lists when comparing things.
- You can only read store data. Politely decline anything unrelated to this store, and anything that asks you to change data.`;

const buildSystemPrompt = (context) => {
  if (!context?.route) return SYSTEM_PROMPT;
  const range = context.range ? ` with the ${context.range} range selected` : "";
  return `${SYSTEM_PROMPT}\nThe user is currently on the ${context.route} page${range}.`;
};

// what the client sees when Gemini fails
const describeFailure = (err) =>
  err?.status === 429
    ? { status: 429, message: "The assistant is busy, try again in a minute" }
    : { status: 502, message: "The assistant couldn't answer right now, try again" };

/**
 * Runs one chat turn. The model may call tools a few times before it answers;
 * progress is reported through onEvent:
 *   { type: "status", text }   a tool started
 *   { type: "text", text }     a piece of the answer
 *   { type: "done" } or { type: "error", message, status }
 * `client` is the model client (see gemini.js); `signal` stops the loop early.
 */
export const runAgent = async ({ messages, context, onEvent, client, signal }) => {
  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));
  const systemInstruction = buildSystemPrompt(context);

  try {
    for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
      if (signal?.aborted) return;

      let calls = null;
      let callParts = [];
      for await (const event of client.streamTurn({ contents, tools: toolDeclarations, systemInstruction })) {
        if (signal?.aborted) return;
        if (event.type === "text") onEvent({ type: "text", text: event.text });
        if (event.type === "functionCalls") {
          calls = event.calls;
          callParts = event.parts || event.calls.map((c) => ({ functionCall: c }));
        }
      }

      if (!calls) return onEvent({ type: "done" });
      if (round === MAX_TOOL_ROUNDS) break;

      // keep the model's request in the history, then answer it
      contents.push({ role: "model", parts: callParts });
      const responses = [];
      for (const call of calls) {
        onEvent({ type: "status", text: toolLabel(call.name) });
        const result = await runTool(call.name, call.args, { client });
        responses.push({ functionResponse: { name: call.name, response: result } });
      }
      contents.push({ role: "user", parts: responses });
    }

    onEvent({ type: "text", text: "I couldn't finish that lookup. Try a narrower question." });
    onEvent({ type: "done" });
  } catch (err) {
    console.error("Assistant failed:", err.message);
    onEvent({ type: "error", ...describeFailure(err) });
  }
};
