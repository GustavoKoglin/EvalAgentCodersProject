"use client";
import Image from "next/image";
import {useState} from "react";
import {useLanguage} from "./language";
export function GoogleButton(){
 const {locale}=useLanguage(),en=locale==="en";
 const [busy,setBusy]=useState(false),[error,setError]=useState("");
 async function login(){
  setBusy(true);setError("");
  try{const {signInWithGoogle}=await import("@/lib/firebase-client");await signInWithGoogle();location.assign("/demonstracao");}
  catch(e){const msg=e instanceof Error?e.message:"";setError(msg==="account-exists"?(en?"This account already uses a password. Sign in using your email.":"Esta conta já usa uma senha. Entre com seu e-mail."):(en?"Google sign-in did not finish. Try again or use your password.":"O login com Google não foi concluído. Tente novamente ou use sua senha."));setBusy(false);}
 }
 return <div><button className="google-login" disabled={busy||!process.env.NEXT_PUBLIC_FIREBASE_API_KEY} onClick={login}><Image alt="" width={20} height={20} src="/brand/google-g.png" />{busy ? (en ? "Connecting…" : "Conectando…") : en?"Continue with Google":"Continuar com Google"}</button>{error&&<p role="alert" className="field-error">{error}</p>}<div className="auth-or">{en?"or use email":"ou use seu e-mail"}</div></div>;
}
