import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

export type Product = Database["public"]["Tables"]["products"]["Row"];
export const categories = ["Canecas", "Porta-Retratos", "Álbuns", "Quadros", "Presentes"] as const;
export const money = (cents: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);
export const sortProducts = <T extends { name: string }>(products: T[]) => [...products].sort((a, b) => a.name.localeCompare(b.name, "pt-BR", { sensitivity: "base" }));
export const customerSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome.").max(100),
  phone: z.string().max(25).regex(/^[\d\s()+.-]+$/, "Informe um telefone válido com DDD.").transform((v) => v.replace(/\D/g, "")).pipe(z.string().regex(/^\d{10,15}$/, "Informe um telefone válido com DDD.")),
  email: z.string().trim().email("Informe um e-mail válido.").max(255),
});
export const productPriceSchema = z.string().trim()
  .refine((value) => value === "" || /^\d+(?:[.,]\d{1,2})?$/.test(value), "Informe um preço válido com até duas casas decimais.")
  .transform((value) => {
    if (value === "") return null;
    const [whole, fraction = ""] = value.replace(",", ".").split(".");
    return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  })
  .pipe(z.number().int().min(0).max(100000000).nullable());
export const productSchema = z.object({
  id: z.string().uuid().optional(),
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{1,50}$/, "Use letras, números e hífens no código.").optional(),
  name: z.string().trim().min(1, "Informe o nome.").max(150),
  category: z.enum(categories),
  description: z.string().trim().max(2000),
  price_cents: z.number().int().min(0).max(100000000).nullable(),
  stock: z.number().int().min(0).max(1000000).nullable(),
  image_url: z.string().max(2000).refine((v) => v.startsWith("https://") || v.startsWith("/__l5e/assets-v1/"), "Selecione uma imagem válida."),
});
export const orderSchema = z.object({
  customer: customerSchema,
  items: z.array(z.object({ product_id: z.string().uuid(), quantity: z.number().int().min(1).max(1000000) })).min(1).max(100),
  request_id: z.string().uuid(),
  customer_token: z.string().uuid().optional(),
});
export const receiptSchema = z.object({ number: z.string(), total_cents: z.number(), items: z.array(z.object({ name: z.string(), code: z.string(), quantity: z.number(), unit_price_cents: z.number() })) });
export type Receipt = z.infer<typeof receiptSchema>;
export function availableQuantity(product: Pick<Product, "stock" | "price_cents">, quantity: number) {
  return product.stock !== null && product.price_cents !== null && Number.isInteger(quantity) && quantity > 0 && quantity <= product.stock;
}
export function availableAddition(product: Pick<Product, "stock" | "price_cents">, quantity: number, existing: number) {
  return Number.isInteger(quantity) && quantity > 0 && Number.isInteger(existing) && existing >= 0 && availableQuantity(product, quantity + existing);
}
export const whatsapp = (message: string) => "https://wa.me/5565992660991?text=" + encodeURIComponent(message);
export function receiptWhatsapp(receipt: Receipt) {
  return whatsapp(`Olá! Vim pelo site com interesse pelos *produtos* do pedido *${receipt.number}*.\n${receipt.items.map((i) => `${i.quantity} × ${i.name} (${i.code}) — ${money(i.unit_price_cents * i.quantity)}`).join("\n")}\nTotal: ${money(receipt.total_cents)}. Quero combinar os detalhes com vocês.`);
}