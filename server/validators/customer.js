import { z } from "zod";

export const customerCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email().max(50),
  password: z.string().min(8).max(72),
  city: z.string().trim().optional(),
  state: z.string().trim().optional(),
  country: z.string().trim().optional(),
  occupation: z.string().trim().optional(),
  phoneNumber: z.string().trim().optional(),
});

// password and role can't be changed through the update endpoint
export const customerUpdateSchema = customerCreateSchema
  .omit({ password: true })
  .partial();
