import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2, ShoppingBag, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useStore } from "./store-provider";
import { availableAddition, availableQuantity, customerSchema, money, receiptWhatsapp, whatsapp, type Product, type Receipt } from "@/lib/store";
import { registerOrder } from "@/lib/store.functions";
import { CustomerFields } from "./customer-fields";
import { pendingRequest, PENDING_KEY } from "@/lib/shopping-storage";

export function ProductDialog({ product, close, viewCart }: { product: Product | null; close: () => void; viewCart: () => void }) {
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);
  const { add, cart } = useStore();
  if (!product) return null;
  const existing = cart.find((i) => i.product.id === product.id)?.quantity ?? 0;
  const canOrder = availableAddition(product, quantity, existing);
  return <Dialog open onOpenChange={(open) => { if (!open) close(); }}><DialogContent className="max-h-[90dvh] overflow-y-auto">
    <DialogTitle className="pr-6 text-3xl text-primary">{product.name}</DialogTitle>
    <DialogDescription>Código: {product.code}</DialogDescription>
    <img src={product.image_url} alt={product.name} className="aspect-square max-h-72 w-full rounded-lg object-cover" />
    <p>{product.description}</p><p>{product.price_cents === null ? "Consulte" : money(product.price_cents)}</p>
    <p className="text-sm text-muted-foreground">{product.stock === null ? "Disponibilidade sob consulta" : product.stock === 0 ? "Sem disponibilidade" : `${product.stock} disponíveis`}</p>
    {product.stock !== null && product.price_cents !== null && <label className="grid gap-2">Quantidade<Input aria-label="Quantidade" type="number" min={1} max={product.stock} value={quantity} onChange={(e) => { setQuantity(Number(e.target.value)); setError(""); }} /></label>}
    {error && <p role="alert" className="text-destructive">{error}</p>}
    {product.price_cents !== null && product.stock !== null && <Button disabled={!canOrder} onClick={() => { if (!canOrder) { setError("Quantidade superior ao estoque disponível."); return; } add(product, quantity); setAdded(true); }}><ShoppingBag />Adicionar ao carrinho</Button>}
    {added && <p role="status">Produto adicionado ao carrinho.</p>}
    <Button variant="outline" onClick={viewCart}>Ver carrinho</Button>
    <Button asChild variant="outline"><a href={whatsapp(`Olá! Vim pelo site com interesse pelo *${product.name}* (${product.code}). Quero saber mais sobre valores e disponibilidade.`)} target="_blank" rel="noreferrer"><MessageCircle />Consultar pelo WhatsApp</a></Button>
  </DialogContent></Dialog>;
}

export function CartDialog({ open, close, products }: { open: boolean; close: () => void; products: Product[] }) {
  const { cart, change, clear, customer: remembered, customerToken, rememberCustomer } = useStore();
  const [customer, setCustomer] = useState({ name: "", phone: "", email: "" });
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [requestId, setRequestId] = useState<string | null>(null);
  const [checkout, setCheckout] = useState(false);
  useEffect(() => { setCustomer(remembered); }, [remembered]);
  const submit = useServerFn(registerOrder);
  const queryClient = useQueryClient();
  const rows = cart.map((i) => ({ ...i, product: products.find((p) => p.id === i.product.id) ?? i.product }));
  const valid = rows.length > 0 && rows.every((r) => products.some((p) => p.id === r.product.id) && availableQuantity(r.product, r.quantity));
  const total = rows.reduce((s, r) => s + (r.product.price_cents ?? 0) * r.quantity, 0);
  async function confirm(event: React.FormEvent) {
    event.preventDefault(); setError("");
    const parsed = customerSchema.safeParse(customer);
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Confira os dados."); return; }
    if (busy) return;
    if (!valid) { setError("Confira as quantidades e a disponibilidade dos produtos."); return; }
    setBusy(true);
    const id = pendingRequest(JSON.stringify({ customer: parsed.data, items: rows.map((r) => ({ id: r.product.id, quantity: r.quantity })) })); setRequestId(id);
    try {
      const result = await submit({ data: { customer: parsed.data, customer_token: customerToken ?? undefined, items: rows.map((r) => ({ product_id: r.product.id, quantity: r.quantity })), request_id: id } });
      if (result.error) { setError(result.error); return; }
      if (result.receipt) { setReceipt(result.receipt); if (customerToken) rememberCustomer(parsed.data, customerToken); setRequestId(null); try { localStorage.removeItem(PENDING_KEY); } catch { /* storage unavailable */ } clear(); await queryClient.invalidateQueries({ queryKey: ["catalogue"] }); await queryClient.invalidateQueries({ queryKey: ["management"] }); }
    } catch { setError("Não foi possível registrar. Tente novamente."); }
    finally { setBusy(false); }
  }
  return <Dialog open={open} onOpenChange={(value) => { if (!value && !busy) close(); }}><DialogContent className="max-h-[90dvh] overflow-y-auto">
    <DialogTitle className="pr-6 text-3xl text-primary">{receipt ? "Pedido registrado" : checkout ? "Finalizar compra" : "Seu carrinho"}</DialogTitle>
    <DialogDescription>{receipt ? `Número: ${receipt.number}` : "Produtos selecionados"}</DialogDescription>
    {receipt ? <><p>Total: {money(receipt.total_cents)}</p><p className="text-sm text-muted-foreground">Pagamento e entrega a combinar com a loja.</p><Button asChild className="btn-whatsapp"><a href={receiptWhatsapp(receipt)} target="_blank" rel="noreferrer"><MessageCircle />Continuar no WhatsApp</a></Button><Button variant="outline" onClick={() => { setReceipt(null); setRequestId(null); setCheckout(false); close(); }}>Concluir</Button></> : rows.length === 0 ? <><p>Seu carrinho está vazio.</p><Button variant="outline" onClick={close}>Continuar comprando</Button></> : <form noValidate onSubmit={confirm} className="grid gap-4">
      {rows.map(({ product, quantity }) => <div key={product.id} className="grid grid-cols-[56px_1fr_auto] items-center gap-3 border-b pb-4"><img src={product.image_url} alt={product.name} className="h-14 w-14 rounded object-cover" /><div><p>{product.name}</p><p className="text-xs text-muted-foreground">{product.code} · {product.price_cents === null ? "Consulte" : money(product.price_cents)}</p><Input aria-label={`Quantidade de ${product.name}`} type="number" min={1} max={product.stock ?? 0} className="mt-2 w-24" value={quantity} disabled={busy} onChange={(e) => { change(product.id, Number(e.target.value)); setRequestId(null); }} />{!availableQuantity(product, quantity) && <p className="text-xs text-destructive">{product.stock === null ? "Sob consulta" : `Disponível: ${product.stock}`}</p>}</div><Button title="Remover produto" aria-label={`Remover ${product.name}`} variant="ghost" size="icon" disabled={busy} onClick={() => { change(product.id, 0); setRequestId(null); }}><Trash2 /></Button></div>)}
      <p className="font-medium">Total: {money(total)}</p>
      {checkout && <CustomerFields value={customer} change={(value) => { setCustomer(value); setRequestId(null); }} busy={busy} />}
      {error && <p role="alert" className="text-destructive">{error}</p>}
      <p className="text-xs text-muted-foreground">Pagamento e entrega a combinar pelo WhatsApp.</p>
      {checkout ? <Button key="register" type="submit" disabled={busy || !valid}>{busy ? "Registrando…" : "Registrar pedido e continuar no WhatsApp"}</Button> : <Button key="checkout" type="button" disabled={!valid} onClick={(event) => { event.preventDefault(); setCheckout(true); }}>Finalizar compra</Button>}
      <Button type="button" variant="outline" disabled={busy} onClick={close}>Continuar comprando</Button>
    </form>}
  </DialogContent></Dialog>;
}