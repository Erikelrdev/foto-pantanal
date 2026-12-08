export type AuthMode = "login" | "signup" | "forgot";
export type AuthFailure = "network" | "weak-password" | "rate-limit" | "credentials" | "unknown";

export function classifyAuthFailure(error: unknown): AuthFailure {
  const info = typeof error === "object" && error !== null ? error as { code?: unknown; name?: unknown; status?: unknown; message?: unknown } : {};
  const code = typeof info.code === "string" ? info.code : "";
  const message = typeof info.message === "string" ? info.message : "";
  if (info.name === "AuthRetryableFetchError" || /failed to fetch|network|load failed|fetch failed/i.test(message)) return "network";
  if (code === "weak_password" || info.name === "AuthWeakPasswordError") return "weak-password";
  if (info.status === 429 || code === "over_request_rate_limit" || code === "over_email_send_rate_limit") return "rate-limit";
  if (code === "invalid_credentials" || code === "email_not_confirmed") return "credentials";
  return "unknown";
}

export const signupGuidance = "Não foi possível criar a conta. Se você já se cadastrou, selecione ‘Já tenho acesso’ e entre com Google, Lovable ou o método usado no cadastro.";

export function authFeedback(error: unknown, mode: AuthMode): string {
  const failure = classifyAuthFailure(error);
  if (failure === "network") return "Não foi possível conectar. Confira sua conexão com a internet e tente novamente.";
  if (failure === "rate-limit") return "Foram feitas várias tentativas. Aguarde alguns minutos antes de tentar novamente.";
  if (failure === "weak-password" && mode === "signup") return "Escolha uma senha mais forte, com pelo menos 8 caracteres. Evite senhas comuns e combine letras, números e símbolos.";
  if (mode === "signup") return signupGuidance;
  if (mode === "forgot") return "Não foi possível enviar o link agora. Tente novamente mais tarde ou entre com o método usado no cadastro.";
  return "Não foi possível entrar. Confira os dados e use o mesmo método do cadastro: Google, Lovable ou e-mail e senha. Se necessário, selecione ‘Esqueci a senha’.";
}

export function isUnconfirmedSignupResult(user: { identities?: unknown[] } | null): boolean {
  return user === null || (Array.isArray(user.identities) && user.identities.length === 0);
}