import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useStore } from "@/components/store-provider";
import { authFeedback, signupGuidance, isUnconfirmedSignupResult, type AuthMode } from "@/lib/auth-feedback";
import "@lovable.dev/cloud-auth-js/styles.css";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Acesso administrativo — Foto Pantanal" }, { name: "description", content: "Entre na administração da Foto Pantanal." }, { property: "og:title", content: "Acesso administrativo — Foto Pantanal" }, { property: "og:description", content: "Acesso seguro à gestão da loja." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Auth,
});
function Auth() {
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [name, setName] = useState("");
  const [error, setError] = useState(""); const [notice, setNotice] = useState(""); const [busy, setBusy] = useState(false);
  const { user } = useStore(); const navigate = useNavigate();
  useEffect(() => { if (user) void navigate({ to: "/admin", replace: true }); }, [user, navigate]);
  function changeMode(next: AuthMode) { setMode(next); setError(""); setNotice(""); setPassword(""); }
  async function submit(event: React.FormEvent) {
    if (busy) { event.preventDefault(); return; }
    event.preventDefault(); setError(""); setNotice("");
    if (!z.string().email().max(255).safeParse(email.trim()).success) { setError("Informe um e-mail válido."); return; }
    if (mode === "signup" && password.length < 8) { setError("Escolha uma senha com pelo menos 8 caracteres."); return; }
    if (mode === "login" && !password) { setError("Informe a senha ou entre com Google ou Lovable."); return; }
    setBusy(true);
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
        if (error) throw error;
        setNotice("Se o cadastro permitir recuperação por e-mail, você receberá um link para redefinir a senha. Você também pode entrar com Google ou Lovable, se usou esse método no cadastro.");
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: window.location.origin, data: { display_name: name.trim() } } });
        if (error) throw error;
        if (isUnconfirmedSignupResult(data.user)) { setError(signupGuidance); return; }
        setNotice(data.session ? "Conta criada." : "Confira seu e-mail e confirme o cadastro antes de entrar.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        await navigate({ to: "/admin", replace: true });
      }
    } catch (failure) { setError(authFeedback(failure, mode)); }
    finally { setBusy(false); }
  }
  async function social(provider: "google" | "lovable") {
    if (busy) return;
    setError(""); setNotice(""); setBusy(true);
    try {
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/auth` });
      if (result.error) { setError(authFeedback(result.error, "login")); return; }
      if (result.redirected) return;
      const { data, error: sessionError } = await supabase.auth.getUser();
      if (sessionError) { setError(authFeedback(sessionError, "login")); return; }
      if (data.user) await navigate({ to: "/admin", replace: true });
      else setError("A entrada não foi concluída. Selecione Google ou Lovable novamente para continuar.");
    } catch (failure) { setError(authFeedback(failure, "login")); }
    finally { setBusy(false); }
  }
  return <main className="mx-auto max-w-md px-6 py-16"><Link to="/" className="font-display text-3xl text-primary">Foto Pantanal</Link><h1 className="mt-8 text-4xl">{mode === "signup" ? "Criar acesso" : mode === "forgot" ? "Recuperar senha" : "Administração"}</h1>
  {mode === "signup" && <div className="mt-4 text-sm text-muted-foreground"><p>Já se cadastrou? Entre com Google, Lovable ou o método usado no cadastro.</p><Button variant="link" className="px-0" disabled={busy} onClick={() => changeMode("login")}>Já tenho acesso</Button></div>}
  {mode === "login" && <p className="mt-4 text-sm text-muted-foreground">Entre com o mesmo método usado no cadastro.</p>}
  <form onSubmit={submit} className="mt-8 grid gap-4">
    {mode === "signup" && <label className="grid gap-1">Nome<Input required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} /></label>}
    <label className="grid gap-1">E-mail<Input type="email" required maxLength={255} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
    {mode !== "forgot" && <label className="grid gap-1">Senha<Input type="password" required minLength={mode === "signup" ? 8 : undefined} maxLength={128} autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} /></label>}
    {error && <p role="alert" className="text-destructive">{error}</p>}{notice && <p role="status">{notice}</p>}
    <Button disabled={busy}>{busy ? "Aguarde…" : mode === "signup" ? "Cadastrar" : mode === "forgot" ? "Enviar link" : "Entrar"}</Button>
  </form>
  {mode !== "forgot" && <div className="mt-4 grid gap-3"><Button disabled={busy} variant="outline" onClick={() => void social("google")}>Continuar com Google</Button><Button disabled={busy} className="lovable-auth-button" onClick={() => void social("lovable")}>Continuar com Lovable</Button></div>}
  <div className="mt-5 flex flex-wrap gap-2">{mode !== "signup" && <Button disabled={busy} variant="link" onClick={() => changeMode("signup")}>Criar acesso</Button>}<Button disabled={busy} variant="link" onClick={() => changeMode(mode === "forgot" ? "login" : "forgot")}>{mode === "forgot" ? "Voltar para entrar" : "Esqueci a senha"}</Button></div>
  </main>;
}