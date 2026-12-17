import { GoogleGenAI } from "@google/genai";

export const CHAT_MODEL = () => process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
export const EMBED_MODEL = () => process.env.GEMINI_EMBED_MODEL || "gemini-embedding-2";
export const EMBED_DIMENSIONS = 768;

export const isConfigured = () => Boolean(process.env.GEMINI_API_KEY);

// Thin wrapper around the Gemini SDK. The agent only talks to this shape
// ({ streamTurn, embed }), so it can be tested with a fake client.
export const createModelClient = (apiKey = process.env.GEMINI_API_KEY) => {
  const ai = new GoogleGenAI({ apiKey });

  // Yields { type: "text", text } while the answer streams, and one
  // { type: "functionCalls", calls, parts } at the end if the model wants tools.
  // `parts` are the raw model parts; they go back into the history as they are
  // because the API expects them (e.g. thought signatures) on the next turn.
  async function* streamTurn({ contents, tools, systemInstruction }) {
    const stream = await ai.models.generateContentStream({
      model: CHAT_MODEL(),
      contents,
      config: { systemInstruction, tools: [{ functionDeclarations: tools }] },
    });

    const calls = [];
    const parts = [];
    for await (const chunk of stream) {
      for (const part of chunk.candidates?.[0]?.content?.parts || []) {
        if (part.functionCall) {
          calls.push({ name: part.functionCall.name, args: part.functionCall.args || {} });
          parts.push(part);
        } else if (part.text && !part.thought) {
          yield { type: "text", text: part.text };
        }
      }
    }
    if (calls.length) yield { type: "functionCalls", calls, parts };
  }

  const embed = async (text) => {
    const response = await ai.models.embedContent({
      model: EMBED_MODEL(),
      contents: text,
      config: { outputDimensionality: EMBED_DIMENSIONS },
    });
    return response.embeddings[0].values;
  };

  return { streamTurn, embed };
};

// one shared client for the whole server; null when no API key is set
let shared = null;
export const getModelClient = () => {
  if (!isConfigured()) return null;
  shared ||= createModelClient();
  return shared;
};
