import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { CustomerFields } from "@/components/customer-fields";
import { useStore } from "@/components/store-provider";
import { customerSchema } from "@/lib/store";
import { registerCustomer } from "@/lib/store.functions";

export const Route = createFileRoute("/cadastro-cliente")({
  head: () => ({ meta: [
    { title: "Cadastro de cliente — Foto Pantanal" },
    { name: "description", content: "Cadastre seus dados para comprar na Foto Pantanal." },
    { property: "og:title", content: "Cadastro de cliente — Foto Pantanal" },
    { property: "og:description", content: "Seu cadastro para compras na Foto Pantanal." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }), component: CustomerRegistration,
});
function CustomerRegistration() {
  const store = useStore();
  const [value, setValue] = useState(store.customer);
  const [token, setToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const save = useServerFn(registerCustomer);
  useEffect(() => { if (store.ready) { setValue(store.customer); setToken(store.customerToken ?? crypto.randomUUID()); } }, [store.ready, store.customer, store.customerToken]);
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setError(""); setSaved(false);
    const parsed = customerSchema.safeParse(value);
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Confira os dados."); return; }
    if (busy || !token) return;
    setBusy(true);
    try {
      const result = await save({ data: { customer: parsed.data, token } });
      if (result.error) { setError(result.error); return; }
      const remembered = store.rememberCustomer(parsed.data, token);
      setSaved(true);
      if (!remembered) setError("Cadastro salvo. Este navegador não permitiu guardar os dados para a próxima visita.");
    } catch { setError("Não foi possível salvar seu cadastro. Confira sua conexão e tente novamente."); }
    finally { setBusy(false); }
  }
  return <div className="min-h-screen"><header className="border-b px-6 py-5"><Button asChild variant="ghost"><Link to="/" className="font-display text-2xl text-primary">Foto Pantanal</Link></Button></header><main className="mx-auto max-w-lg px-6 py-12"><h1 className="text-4xl text-primary">Cadastro de cliente</h1><form noValidate onSubmit={submit} className="mt-8 grid gap-4"><CustomerFields value={value} change={(next) => { setValue(next); setSaved(false); }} busy={busy} />{error && <p role="alert" className="text-destructive">{error}</p>}{saved && <p role="status">Cadastro salvo com sucesso.</p>}<Button disabled={busy || !token} type="submit">{busy ? "Salvando…" : "Salvar cadastro"}</Button><Button asChild variant="outline"><Link to="/">Continuar comprando</Link></Button></form></main></div>;
}