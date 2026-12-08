import { z } from "zod";
import { customerSchema, productSchema } from "./store";

export const CART_KEY = "foto-pantanal-cart-v1";
export const CUSTOMER_KEY = "foto-pantanal-customer-v1";
export const PENDING_KEY = "foto-pantanal-pending-v1";
export const cartStorageSchema = z.array(z.object({ product: productSchema.extend({ id: z.string().uuid(), code: z.string(), created_at: z.string(), updated_at: z.string() }), quantity: z.number().int().min(1).max(1000000) })).max(100);
export const registrationSchema = z.object({ customer: customerSchema, token: z.string().uuid() });
export type CustomerData = z.infer<typeof customerSchema>;
export function readStored<T>(key: string, schema: z.ZodType<T>): T | null {
  try { const parsed = schema.safeParse(JSON.parse(localStorage.getItem(key) ?? "null")); return parsed.success ? parsed.data : null; } catch { return null; }
}
export function writeStored(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}
export function pendingRequest(fingerprint: string) {
  const previous = readStored(PENDING_KEY, z.object({ fingerprint: z.string(), id: z.string().uuid() }));
  if (previous?.fingerprint === fingerprint) return previous.id;
  const id = crypto.randomUUID();
  writeStored(PENDING_KEY, { fingerprint, id });
  return id;
}