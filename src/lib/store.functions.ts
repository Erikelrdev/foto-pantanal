import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { productSchema, customerSchema, orderSchema, receiptSchema, sortProducts } from "./store";

async function hashValue(value: string) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(hash), (v) => v.toString(16).padStart(2, "0")).join("");
}
export const registerCustomer = createServerFn({ method: "POST" }).inputValidator((input: unknown) => z.object({ customer: customerSchema, token: z.string().uuid() }).parse(input)).handler(async ({ data }) => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const result = await supabaseAdmin.rpc("register_store_customer", { _customer: data.customer, _token_hash: await hashValue(data.token), _ip_hash: await hashValue(`registration:${getRequestHeader("cf-connecting-ip") ?? "local-preview"}`) });
  if (result.error) return { error: result.error.message.startsWith("Limite de cadastros") ? "Limite de cadastros atingido. Tente mais tarde." : "Não foi possível salvar seu cadastro. Tente novamente." };
  return { success: true };
});

export const getCatalogue = createServerFn({ method: "GET" }).handler(async () => {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("O catálogo está temporariamente indisponível.");
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
  const products = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await client.from("products").select("*").order("id").range(offset, offset + 999);
    if (error) throw new Error("Não foi possível carregar os produtos.");
    products.push(...data);
    if (data.length < 1000) break;
  }
  return sortProducts(products);
});

export const getManagement = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data: admin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  const { data: profile } = await context.supabase.from("profiles").select("display_name,avatar_url").eq("id", context.userId).single();
  if (!admin) return { admin: false as const, profile, products: [], customers: [], orders: [] };
  const products = [];
  const customers = [];
  const orders = [];
  for (let offset = 0; ; offset += 1000) {
    const [p, c, o] = await Promise.all([
      context.supabase.from("products").select("*").order("id").range(offset, offset + 999),
      context.supabase.from("customers").select("*").order("created_at", { ascending: false }).order("id").range(offset, offset + 999),
      context.supabase.from("orders").select("*,customers(name,phone,email),order_items(*)").order("created_at", { ascending: false }).order("id").range(offset, offset + 999),
    ]);
    if (p.error || c.error || o.error) throw new Error("Não foi possível carregar a gestão.");
    products.push(...p.data); customers.push(...c.data); orders.push(...o.data);
    if (p.data.length < 1000 && c.data.length < 1000 && o.data.length < 1000) break;
  }
  return { admin: true as const, profile, products: sortProducts(products), customers, orders };
});

export const saveProduct = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => productSchema.parse(input)).handler(async ({ data, context }) => {
  const { id, code, ...fields } = data;
  const result = id
    ? await context.supabase.from("products").update(fields).eq("id", id).select().single()
    : await context.supabase.from("products").insert({ ...fields, ...(code ? { code } : {}) }).select().single();
  if (result.error) return { error: result.error.code === "23505" ? "Este código já está cadastrado. Escolha outro código." : "Não foi possível salvar. Verifique seus dados e sua permissão." };
  return { product: result.data };
});
export const saveStock = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => z.object({ id: z.string().uuid(), stock: z.number().int().min(0).max(1000000).nullable() }).parse(input)).handler(async ({ data, context }) => {
  const { error } = await context.supabase.from("products").update({ stock: data.stock }).eq("id", data.id).select().single();
  if (error) throw new Error("Não foi possível atualizar o estoque.");
  return { success: true };
});
export const saveCustomer = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => customerSchema.extend({ id: z.string().uuid().optional() }).parse(input)).handler(async ({ data, context }) => {
  const { id, ...fields } = data;
  const result = id ? await context.supabase.from("customers").update(fields).eq("id", id).select().single() : await context.supabase.from("customers").insert(fields).select().single();
  if (result.error) throw new Error("Não foi possível salvar o cliente.");
  return { success: true };
});
export const saveProfile = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => z.object({ display_name: z.string().trim().max(100) }).parse(input)).handler(async ({ data, context }) => {
  const { error } = await context.supabase.from("profiles").update(data).eq("id", context.userId);
  if (error) throw new Error("Não foi possível salvar o perfil.");
  return { success: true };
});
export const registerOrder = createServerFn({ method: "POST" }).inputValidator((input: unknown) => orderSchema.parse(input)).handler(async ({ data }) => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const ip = getRequestHeader("cf-connecting-ip") ?? "local-preview";
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip));
  const ipHash = Array.from(new Uint8Array(hash), (v) => v.toString(16).padStart(2, "0")).join("");
  const customer = { ...data.customer, ...(data.customer_token ? { registration_hash: await hashValue(data.customer_token) } : {}) };
  const result = await supabaseAdmin.rpc("register_store_order", { _customer: customer, _items: data.items, _request_id: data.request_id, _ip_hash: ipHash });
  if (result.error) {
    const message = result.error.message;
    return { error: /^(Estoque insuficiente|Preço sob consulta|Disponibilidade sob consulta|Limite de pedidos|Confira os dados|Quantidade inválida|Produto não encontrado|Pedido inválido|Selecione os produtos)/.test(message) ? message : "Não foi possível registrar seu pedido. Tente novamente." };
  }
  return { receipt: receiptSchema.parse(result.data) };
});