"use client";
import Image from "next/image";
import { useState, type FormEvent } from "react";
import { useLanguage } from "./language";

export function GoogleButton() {
  const en = useLanguage().locale === "en";
  const [pending, setPending] = useState<{ token: string; email: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function login(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    if (busy) return;
    const password = event ? new FormData(event.currentTarget).get("linkPassword") : undefined;
    setBusy(true);
    setError("");
    try {
      const token = pending?.token ?? await (await import("@/lib/firebase-client")).signInWithGoogle();
      const response = await fetch("/api/auth/firebase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, linkAccount: true })
      });
      const result = await response.json().catch(() => null);
      if (response.ok && result?.status === "confirm_password") {
        setPending({ token, email: result.email });
      } else if (response.ok && result?.ok === true) {
        location.assign("/demonstracao");
      } else if (result?.error === "incorrect_password") {
        setError(en ? "Incorrect EvalAgent password. Try again." : "Senha do EvalAgent incorreta. Tente novamente.");
      } else {
        setPending(null);
        setError(response.status === 409
          ? (en ? "This Google identity cannot be linked to this account." : "Esta identidade do Google não pode ser vinculada a esta conta.")
          : (en ? "Select your Google account again to continue." : "Selecione sua conta do Google novamente para continuar."));
      }
    } catch {
      setError(en ? "Could not connect. Please try again." : "Não foi possível conectar. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  return <div>
    {pending ? <form className="google-confirm" onSubmit={login}>
      <p>{en ? "Confirm your EvalAgent password to link Google to" : "Confirme sua senha do EvalAgent para vincular o Google a"} <strong>{pending.email}</strong>.</p>
      <label className="field">{en ? "EvalAgent password" : "Senha do EvalAgent"}
        <input autoFocus type="password" name="linkPassword" autoComplete="current-password" required />
      </label>
      <button className="submit" disabled={busy}>{en ? "Link Google and sign in" : "Vincular Google e entrar"}</button>
      <button type="button" disabled={busy} onClick={() => {setPending(null); setError("");}}>{en ? "Cancel" : "Cancelar"}</button>
    </form> : <button type="button" className="google-login" disabled={busy || !process.env.NEXT_PUBLIC_FIREBASE_API_KEY} onClick={() => login()}>
      <Image alt="" width={20} height={20} src="/brand/google-g.png" />
      {busy ? (en ? "Connecting…" : "Conectando…") : (en ? "Continue with Google" : "Continuar com Google")}
    </button>}
    {error && <p role="alert" className="field-error">{error}</p>}
    <div className="auth-or">{en ? "or use email" : "ou use seu e-mail"}</div>
  </div>;
}
