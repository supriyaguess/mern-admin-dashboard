import { z } from "zod";

export const chatSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(2000),
      })
    )
    .min(1)
    .max(20)
    .refine((messages) => messages.at(-1)?.role === "user", "the last message must be from the user"),
  // only used to tell the assistant which page the user is looking at
  context: z
    .object({
      route: z.string().trim().max(100),
      range: z.string().trim().max(10).optional(),
    })
    .optional(),
});
