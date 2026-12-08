import { describe, expect, it } from "vitest";
import { availableQuantity, availableAddition, productPriceSchema, customerSchema, orderSchema, productSchema, sortProducts, money } from "@/lib/store";

describe("RF01–RF05 rules", () => {
  it("RF01 preserves unknown price and stock instead of inventing values", () => {
    const parsed = productSchema.parse({ name: "Caneca", category: "Canecas", description: "", price_cents: null, stock: null, image_url: "/__l5e/assets-v1/original.jpg" });
    expect([parsed.price_cents, parsed.stock]).toEqual([null, null]);
    expect(money(1234)).toContain("12,34");
  });
  it("RF02 normalizes inserted identification codes", () => {
    const result = productSchema.parse({ code: " fp-abc ", name: "Caneca", category: "Canecas", description: "", price_cents: null, stock: null, image_url: "https://example.org/photo.jpg" });
    expect(result.code).toBe("FP-ABC");
  });
  it("RF03 sorts names A–Z with pt-BR accents after insert", () => {
    expect(sortProducts([{ name: "Porta-Retratos" }, { name: "Caneca" }, { name: "Álbum" }, { name: "Caixa" }]).map((p) => p.name)).toEqual(["Álbum", "Caixa", "Caneca", "Porta-Retratos"]);
  });
  it("RF04 requires all customer fields and integer item quantities", () => {
    expect(customerSchema.safeParse({ name: "Cliente", phone: "(65) 99999-9999", email: "cliente@example.org" }).success).toBe(true);
    expect(customerSchema.safeParse({ name: "", phone: "123", email: "invalid" }).success).toBe(false);
    expect(orderSchema.safeParse({ customer: { name: "Cliente", phone: "65999999999", email: "cliente@example.org" }, items: [{ product_id: "00000000-0000-4000-8000-000000000001", quantity: 1.5 }], request_id: "00000000-0000-4000-8000-000000000002" }).success).toBe(false);
  });
  it("RF05 prevents quantities above stock and unavailable products", () => {
    expect(availableQuantity({ stock: 2, price_cents: 1000 }, 2)).toBe(true);
    expect(availableQuantity({ stock: 2, price_cents: 1000 }, 3)).toBe(false);
    expect(availableQuantity({ stock: 0, price_cents: 1000 }, 1)).toBe(false);
    expect(availableQuantity({ stock: null, price_cents: null }, 1)).toBe(false);
  });
  it("RF01 converts entered prices exactly without rounding or inventing unknown prices", () => {
    expect(productPriceSchema.parse("1,99")).toBe(199);
    expect(productPriceSchema.parse("0.29")).toBe(29);
    expect(productPriceSchema.parse("  ")).toBeNull();
    expect(productPriceSchema.safeParse("1.999").success).toBe(false);
    expect(productPriceSchema.safeParse("1e2").success).toBe(false);
  });
  it("RF05 rejects negative additions even when the resulting cart quantity would be positive", () => {
    expect(availableAddition({ stock: 5, price_cents: 1000 }, -1, 2)).toBe(false);
    expect(availableAddition({ stock: 5, price_cents: 1000 }, 0, 2)).toBe(false);
    expect(availableAddition({ stock: 5, price_cents: 1000 }, 1, 2)).toBe(true);
    expect(availableAddition({ stock: 5, price_cents: 1000 }, 4, 2)).toBe(false);
  });
});