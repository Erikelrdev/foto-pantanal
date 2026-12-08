import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useStore } from "@/components/store-provider";
export const Route = createFileRoute("/reset-password")({ head: () => ({ meta: [{ title: "Redefinir senha — Foto Pantanal" }, { name: "description", content: "Defina uma nova senha para sua conta Foto Pantanal." }, { property: "og:title", content: "Redefinir senha — Foto Pantanal" }, { property: "og:description", content: "Recuperação segura de acesso." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }), component: ResetPassword });
function ResetPassword() {
  const [recovery, setRecovery] = useState(false); const [password, setPassword] = useState(""); const [confirm, setConfirm] = useState(""); const [message, setMessage] = useState(""); const [busy, setBusy] = useState(false);
  const { recovery: recoverySession } = useStore();
  useEffect(() => { setRecovery(new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery"); }, []);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy || (!recovery && !recoverySession)) return;
    if (password.length < 8 || password !== confirm) { setMessage("Use pelo menos 8 caracteres e confirme a mesma senha."); return; }
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      setMessage(error ? "O link não é válido ou expirou. Solicite outro link." : "Senha atualizada. Você pode entrar com a nova senha.");
    } catch { setMessage("Não foi possível atualizar a senha. Solicite outro link."); }
    finally { setBusy(false); }
  }
  return <main className="mx-auto max-w-md px-6 py-16"><h1 className="text-4xl">Redefinir senha</h1>{recovery || recoverySession ? <form onSubmit={submit} className="mt-8 grid gap-4"><label>Nova senha<Input required type="password" minLength={8} maxLength={128} value={password} onChange={(e) => setPassword(e.target.value)} /></label><label>Confirmar senha<Input required type="password" minLength={8} maxLength={128} value={confirm} onChange={(e) => setConfirm(e.target.value)} /></label><Button disabled={busy}>Salvar senha</Button></form> : <p className="mt-6">Abra o link de recuperação recebido por e-mail.</p>}{message && <p role="status" className="mt-4">{message}</p>}<Link to="/auth" className="mt-6 inline-block text-primary underline">Voltar para entrar</Link></main>;
}