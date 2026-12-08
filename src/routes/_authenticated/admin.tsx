import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { managementOptions } from "@/lib/store.queries";
import { saveProduct, saveStock } from "@/lib/store.functions";
import { categories, money, productPriceSchema, sortProducts, type Product } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

type Customer = Database["public"]["Tables"]["customers"]["Row"];
type OrderItem = Database["public"]["Tables"]["order_items"]["Row"];
type Order = Database["public"]["Tables"]["orders"]["Row"] & { customers: { name: string; phone: string; email: string } | null; order_items: OrderItem[] };

export const Route = createFileRoute("/_authenticated/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Gestão da loja — Foto Pantanal" },
      { name: "description", content: "Gerencie produtos, clientes e pedidos da Foto Pantanal." },
      { property: "og:title", content: "Gestão da loja — Foto Pantanal" },
      { property: "og:description", content: "Gerencie produtos, clientes e pedidos da loja." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(managementOptions()),
  component: Admin,
});

function Admin() {
  const { data } = useSuspenseQuery(managementOptions());
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }
  if (!data.admin) {
    return (
      <main className="mx-auto max-w-md px-6 py-24 text-center">
        <h1 className="text-4xl text-primary">Acesso restrito</h1>
        <p className="mt-4 text-muted-foreground">Sua conta existe, mas o acesso administrativo precisa ser autorizado pelo responsável do projeto.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Button asChild variant="outline"><Link to="/">Voltar para a loja</Link></Button>
          <Button variant="outline" onClick={() => void signOut()}>Sair</Button>
        </div>
      </main>
    );
  }
  return (
    <div className="min-h-screen">
      <header className="border-b bg-background/95">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div>
            <p className="eyebrow">Painel</p>
            <h1 className="text-3xl text-primary">Gestão da loja</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">{data.profile?.display_name ?? "Administrador"}</span>
            <Button asChild variant="outline" size="sm"><Link to="/">Ver loja</Link></Button>
            <Button variant="outline" size="sm" onClick={() => void signOut()}>Sair</Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-10">
        <Tabs defaultValue="produtos">
          <TabsList>
            <TabsTrigger value="produtos">Produtos</TabsTrigger>
            <TabsTrigger value="clientes">Clientes</TabsTrigger>
            <TabsTrigger value="pedidos">Pedidos</TabsTrigger>
          </TabsList>
          <TabsContent value="produtos"><ProductsTab products={sortProducts(data.products)} /></TabsContent>
          <TabsContent value="clientes"><CustomersTab customers={data.customers} /></TabsContent>
          <TabsContent value="pedidos"><OrdersTab orders={data.orders} /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function ProductsTab({ products }: { products: Product[] }) {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [stockError, setStockError] = useState("");
  const [search, setSearch] = useState("");
  const visibleProducts = products.filter((p) => `${p.name} ${p.code}`.toLocaleLowerCase("pt-BR").includes(search.toLocaleLowerCase("pt-BR")));
  return (
    <div className="mt-6">
      <div className="mb-4 flex flex-wrap justify-between gap-3">
        <Input aria-label="Pesquisar produtos por nome ou código" placeholder="Pesquisar nome ou código" className="max-w-sm" value={search} onChange={(e) => setSearch(e.target.value)} />
        <Button onClick={() => setEditing("new")}>Novo produto</Button>
      </div>
      {stockError && <p role="alert" className="mb-3 text-destructive">{stockError}</p>}
      <div className="overflow-x-auto rounded-2xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Produto</TableHead>
              <TableHead>Código</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Preço</TableHead>
              <TableHead>Estoque</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleProducts.map((product) => (
              <TableRow key={product.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <img src={product.image_url} alt="" className="h-12 w-12 rounded object-cover" />
                    <span className="font-medium">{product.name}</span>
                  </div>
                </TableCell>
                <TableCell className="whitespace-nowrap">{product.code}</TableCell>
                <TableCell>{product.category}</TableCell>
                <TableCell className="whitespace-nowrap">{product.price_cents === null ? "Consulte" : money(product.price_cents)}</TableCell>
                <TableCell>
                  <StockInput product={product} onError={setStockError} />
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" size="sm" onClick={() => setEditing(product)}>Editar</Button>
                </TableCell>
              </TableRow>
            ))}
            {visibleProducts.length === 0 && (
              <TableRow><TableCell colSpan={6} className="py-10 text-center text-muted-foreground">Nenhum produto cadastrado.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {editing && <ProductFormDialog product={editing === "new" ? null : editing} close={() => setEditing(null)} invalidate={() => { void queryClient.invalidateQueries({ queryKey: ["management"] }); void queryClient.invalidateQueries({ queryKey: ["catalogue"] }); }} />}
    </div>
  );
}

function StockInput({ product, onError }: { product: Product; onError: (message: string) => void }) {
  const save = useServerFn(saveStock);
  const queryClient = useQueryClient();
  const [value, setValue] = useState(product.stock === null ? "" : String(product.stock));
  const [busy, setBusy] = useState(false);
  useEffect(() => { setValue(product.stock === null ? "" : String(product.stock)); }, [product.stock]);
  async function commit() {
    if (value === (product.stock === null ? "" : String(product.stock))) return;
    const parsed = value === "" ? null : Number(value);
    if (parsed !== null && (!Number.isInteger(parsed) || parsed < 0 || parsed > 1000000)) { onError("Informe um estoque válido."); return; }
    setBusy(true);
    try {
      await save({ data: { id: product.id, stock: parsed } });
      onError("");
      await queryClient.invalidateQueries({ queryKey: ["management"] });
      await queryClient.invalidateQueries({ queryKey: ["catalogue"] });
    } catch { onError("Não foi possível atualizar o estoque."); }
    finally { setBusy(false); }
  }
  return (
    <Input aria-label={`Estoque de ${product.name}`} type="number" min={0} className="w-24" disabled={busy} value={value} onChange={(e) => setValue(e.target.value)} onBlur={commit} />
  );
}

function ProductFormDialog({ product, close, invalidate }: { product: Product | null; close: () => void; invalidate: () => void }) {
  const save = useServerFn(saveProduct);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    name: product?.name ?? "",
    code: product?.code ?? "",
    category: product?.category ?? categories[0],
    description: product?.description ?? "",
    image_url: product?.image_url ?? "",
    price: product?.price_cents === null || product?.price_cents === undefined ? "" : String(product.price_cents / 100),
    stock: product?.stock === null || product?.stock === undefined ? "" : String(product.stock),
  });
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setError("");
    const price = productPriceSchema.safeParse(form.price);
    if (!price.success) { setError(price.error.issues[0]?.message ?? "Informe um preço válido."); return; }
    const price_cents = price.data;
    const stock = form.stock.trim() === "" ? null : Number(form.stock);
    const payload = {
      id: product?.id,
      code: form.code.trim() === "" ? undefined : form.code.trim(),
      name: form.name,
      category: form.category,
      description: form.description,
      image_url: form.image_url,
      price_cents,
      stock,
    };
    const parsed = (await import("@/lib/store")).productSchema.safeParse(payload);
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Confira os dados."); return; }
    setBusy(true);
    try {
      const result = await save({ data: parsed.data });
      if ("error" in result && result.error) { setError(result.error); return; }
      invalidate();
      close();
    } catch { setError("Não foi possível salvar o produto."); }
    finally { setBusy(false); }
  }
  return (
    <Dialog open onOpenChange={(open) => { if (!open) close(); }}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogTitle className="text-3xl text-primary">{product ? "Editar produto" : "Novo produto"}</DialogTitle>
        <DialogDescription>Preencha os dados do produto. Deixe preço ou estoque vazios para “sob consulta”.</DialogDescription>
        <form onSubmit={submit} className="grid gap-4">
          <label className="grid gap-1 text-sm">Nome<Input required maxLength={150} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label className="grid gap-1 text-sm">{product ? "Código" : "Código (opcional)"}<Input readOnly={!!product} maxLength={50} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} /></label>
          <label className="grid gap-1 text-sm">Categoria
            <select className="rounded-md border bg-background px-3 py-2" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as (typeof categories)[number] })}>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-sm">Descrição<Textarea maxLength={2000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
          <label className="grid gap-1 text-sm">Imagem<Input required maxLength={2000} value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1 text-sm">Preço (R$, vazio = consulte)<Input inputMode="decimal" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></label>
            <label className="grid gap-1 text-sm">Estoque (vazio = sob consulta)<Input type="number" min={0} value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></label>
          </div>
          {error && <p role="alert" className="text-destructive">{error}</p>}
          <Button type="submit" disabled={busy}>{busy ? "Salvando…" : "Salvar produto"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CustomersTab({ customers }: { customers: Customer[] }) {
  return (
    <div className="mt-6 overflow-x-auto rounded-2xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead>Telefone</TableHead>
            <TableHead>E-mail</TableHead>
            <TableHead>Cadastro</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {customers.map((customer) => (
            <TableRow key={customer.id}>
              <TableCell className="font-medium">{customer.name}</TableCell>
              <TableCell className="whitespace-nowrap">{customer.phone}</TableCell>
              <TableCell>{customer.email}</TableCell>
              <TableCell className="whitespace-nowrap">{new Date(customer.created_at).toLocaleDateString("pt-BR")}</TableCell>
            </TableRow>
          ))}
          {customers.length === 0 && (
            <TableRow><TableCell colSpan={4} className="py-10 text-center text-muted-foreground">Nenhum cliente cadastrado.</TableCell></TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}

function OrdersTab({ orders }: { orders: Order[] }) {
  return (
    <div className="mt-6 grid gap-4">
      {orders.map((order) => (
        <article key={order.id} className="rounded-2xl border bg-card p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="font-display text-2xl text-primary">Pedido {order.number}</p>
              <p className="text-sm text-muted-foreground">
                {new Date(order.created_at).toLocaleString("pt-BR")} · {order.customers?.name ?? "Cliente"} · {order.customers?.phone ?? ""}
              </p>
            </div>
            <div className="text-right">
              <p className="font-medium">{money(order.total_cents)}</p>
              <p className="text-xs uppercase tracking-widest text-muted-foreground">{order.status}</p>
            </div>
          </div>
          <ul className="mt-4 divide-y text-sm">
            {order.order_items.map((item) => (
              <li key={item.id} className="flex justify-between gap-4 py-2">
                <span>{item.quantity} × {item.product_name} ({item.product_code})</span>
                <span>{money(item.unit_price_cents * item.quantity)}</span>
              </li>
            ))}
          </ul>
        </article>
      ))}
      {orders.length === 0 && <p className="rounded-2xl border bg-card py-10 text-center text-muted-foreground">Nenhum pedido registrado.</p>}
    </div>
  );
}
