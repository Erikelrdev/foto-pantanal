import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import type { User } from "@supabase/supabase-js";
import { availableAddition, type Product } from "@/lib/store";
import { CART_KEY, CUSTOMER_KEY, cartStorageSchema, readStored, registrationSchema, writeStored, type CustomerData } from "@/lib/shopping-storage";

type CartItem = { product: Product; quantity: number };
type StoreContext = { user: User | null; recovery: boolean; ready: boolean; customer: CustomerData; customerToken: string | null; rememberCustomer: (customer: CustomerData, token: string) => boolean; cart: CartItem[]; add: (product: Product, quantity: number) => void; change: (id: string, quantity: number) => void; clear: () => void };
const Context = createContext<StoreContext | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [recovery, setRecovery] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [customer, setCustomer] = useState<CustomerData>({ name: "", phone: "", email: "" });
  const [customerToken, setCustomerToken] = useState<string | null>(null);
  useEffect(() => {
    const stored = readStored(CART_KEY, cartStorageSchema);
    // Only IDs and quantities are authoritative; checkout resolves live products.
    if (stored) setCart(stored as CartItem[]);
    const registration = readStored(CUSTOMER_KEY, registrationSchema);
    if (registration) { setCustomer(registration.customer); setCustomerToken(registration.token); }
    setReady(true);
  }, []);
  useEffect(() => { if (ready) writeStored(CART_KEY, cart); }, [cart, ready]);
  const router = useRouter();
  const queryClient = useQueryClient();
  useEffect(() => {
    let active = true;
    setRecovery(new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery");
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      setUser(session?.user ?? null);
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
      if (event === "SIGNED_OUT") setRecovery(false);
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      void router.invalidate();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
    });
    void supabase.auth.getUser().then(({ data }) => { if (active) setUser(data.user); });
    return () => { active = false; subscription.unsubscribe(); };
  }, [router, queryClient]);
  return <Context.Provider value={{ user, recovery, ready, customer, customerToken, rememberCustomer: (value, token) => { setCustomer(value); setCustomerToken(token); return writeStored(CUSTOMER_KEY, { customer: value, token }); }, cart, add: (product, quantity) => setCart((rows) => {
    const found = rows.find((r) => r.product.id === product.id);
    if (!availableAddition(product, quantity, found?.quantity ?? 0)) return rows;
    if (found) return rows.map((r) => r.product.id === product.id ? { product, quantity: r.quantity + quantity } : r);
    return [...rows, { product, quantity }];
  }), change: (id, quantity) => setCart((rows) => quantity <= 0 ? rows.filter((r) => r.product.id !== id) : rows.map((r) => r.product.id === id ? { ...r, quantity } : r)), clear: () => setCart([]) }}>{children}</Context.Provider>;
}
export function useStore() { const value = useContext(Context); if (!value) throw new Error("StoreProvider missing"); return value; }