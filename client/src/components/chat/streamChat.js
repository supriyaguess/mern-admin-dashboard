// Sends the conversation to POST /chat and reads the Server-Sent Events reply.
// (EventSource can only do GET, so the stream is read with fetch.)
// Calls onEvent for every { type: "status" | "text" | "done" | "error" } event.
// Throws an Error with a `status` when the server answers with a plain JSON error.
const baseUrl = (process.env.REACT_APP_BASE_URL || "").replace(/\/+$/, "");

export const streamChat = async ({ messages, context, token, signal, onEvent }) => {
  const response = await fetch(`${baseUrl}/chat`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify({ messages, context }),
    signal,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw Object.assign(new Error(body.message || "The assistant couldn't answer"), { status: response.status });
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    // events are separated by a blank line
    const chunks = buffer.split("\n\n");
    buffer = chunks.pop();
    for (const chunk of chunks) {
      const line = chunk.split("\n").find((l) => l.startsWith("data: "));
      if (line) onEvent(JSON.parse(line.slice(6)));
    }
  }
};
