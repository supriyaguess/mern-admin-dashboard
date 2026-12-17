import { z } from "zod";

export const transactionSchema = z.object({
  userId: z.string().trim().min(1),
  cost: z.coerce.number().min(0),
  products: z
    .array(z.string().regex(/^[a-f\d]{24}$/i, "Invalid product id"))
    .optional()
    .default([]),
});
