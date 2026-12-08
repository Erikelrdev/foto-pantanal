import { beforeEach, describe, expect, it } from "vitest";
import { CART_KEY, CUSTOMER_KEY, cartStorageSchema, pendingRequest, readStored, registrationSchema, writeStored } from "@/lib/shopping-storage";
import { customerSchema } from "@/lib/store";

describe("Public shopping persistence", () => {
  beforeEach(() => localStorage.clear());
  it("persists and restores actual cart quantities across reads", () => {
    const product = { id: "00000000-0000-4000-8000-000000000001", code: "FP-TEST", name: "Caneca", category: "Canecas", description: "", price_cents: 3990, stock: 18, image_url: "https://example.org/photo.jpg", created_at: "2026-10-29", updated_at: "2026-10-29" };
    writeStored(CART_KEY, [{ product, quantity: 2 }]);
    expect(readStored(CART_KEY, cartStorageSchema)?.[0]?.quantity).toBe(2);
    writeStored(CART_KEY, [{ product, quantity: -1 }]);
    expect(readStored(CART_KEY, cartStorageSchema)).toBeNull();
  });
  it("reuses customer contact fields without treating them as admin credentials", () => {
    writeStored(CUSTOMER_KEY, { customer: { name: "Teste", phone: "(65) 99999-9999", email: "teste@example.org" }, token: "00000000-0000-4000-8000-000000000002" });
    expect(readStored(CUSTOMER_KEY, registrationSchema)?.customer.phone).toBe("65999999999");
    expect(customerSchema.safeParse({ name: "Teste", phone: "abc65999999999", email: "teste@example.org" }).success).toBe(false);
  });
  it("retains retry request ID across reloads but separates distinct checkout input", () => {
    const id = pendingRequest("same-order");
    expect(pendingRequest("same-order")).toBe(id);
    expect(pendingRequest("changed-order")).not.toBe(id);
  });
  it("rejects malformed stored data instead of breaking the store", () => {
    localStorage.setItem(CART_KEY, "not json");
    expect(readStored(CART_KEY, cartStorageSchema)).toBeNull();
    writeStored(CART_KEY, [{ product: { id: "invalid" }, quantity: 1 }]);
    expect(readStored(CART_KEY, cartStorageSchema)).toBeNull();
  });
});