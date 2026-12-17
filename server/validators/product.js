import { z } from "zod";

export const productSchema = z.object({
  name: z.string().trim().min(1).max(100),
  price: z.coerce.number().min(0),
  description: z.string().trim().max(500).optional().default(""),
  category: z.string().trim().min(1).max(50),
  rating: z.coerce.number().min(0).max(5).optional().default(0),
  supply: z.coerce.number().int().min(0).optional().default(0),
  imageUrl: z.string().trim().url().max(500).startsWith("https://").optional().or(z.literal("")),
});
