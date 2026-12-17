import { runAgent } from "../services/chat/agent.js";

// Streams the answer as Server-Sent Events. `getClient` returns the model
// client, or null when no API key is configured.
export const createChatHandler = (getClient) => async (req, res) => {
  const client = getClient();
  if (!client) return res.status(503).json({ message: "Assistant isn't configured" });

  const controller = new AbortController();
  // stop working if the browser goes away before we finish
  res.on("close", () => {
    if (!res.writableFinished) controller.abort();
  });

  // Headers are sent with the first event. If Gemini fails before anything was
  // streamed, the client gets a normal JSON error with the right status code.
  let streaming = false;
  const onEvent = (event) => {
    if (controller.signal.aborted || res.writableEnded) return;
    if (!streaming) {
      if (event.type === "error") return res.status(event.status).json({ message: event.message });
      streaming = true;
      res.writeHead(200, {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      });
      res.flushHeaders();
    }
    res.write(`data: ${JSON.stringify(event)}\n\n`);
  };

  await runAgent({ messages: req.body.messages, context: req.body.context, onEvent, client, signal: controller.signal });
  if (streaming) res.end();
};
