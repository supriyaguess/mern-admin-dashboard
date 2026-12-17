import { z } from "zod";
import { ORDER_STATUSES } from "../models/Transaction.js";

export const transactionSchema = z.object({
  userId: z.string().trim().min(1),
  customerName: z.string().trim().max(100).optional(),
  cost: z.coerce.number().min(0),
  status: z.enum(ORDER_STATUSES).optional().default("paid"),
  placedAt: z.coerce.date().optional(),
  products: z
    .array(z.string().regex(/^[a-f\d]{24}$/i, "Invalid product id"))
    .optional()
    .default([]),
});
