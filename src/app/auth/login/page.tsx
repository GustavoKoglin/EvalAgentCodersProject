"use client";
import {useState} from "react";
import Link from "next/link";
import {useLanguage} from "@/components/language";
import {GoogleButton} from "@/components/google-button";
export default function Login(){
 const en=useLanguage().locale==="en";
 const [error,setError]=useState(false),[busy,setBusy]=useState(false);
 async function submit(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();setError(false);setBusy(true);
  const body=Object.fromEntries(new FormData(event.currentTarget));
  try{const r=await fetch("/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});if(!r.ok)throw Error();location.assign("/demonstracao");}
  catch{setError(true);setBusy(false);}
 }
 return <><h1>{en?"Sign in":"Entrar"}</h1><p className="form-intro">{en?"Access your product reviews.":"Acesse suas avaliações de produtos."}</p><GoogleButton />
 <form onSubmit={submit} className="signup-form"><label className="field">E-mail<input name="email" type="email" autoComplete="username" required/></label>
 <label className="field">{en?"Password":"Senha"}<input name="password" type="password" autoComplete="current-password" required/></label>
 {error&&<p className="server-error" role="alert">{en?"Could not sign in. Check your email and password.":"Não foi possível entrar. Confira seu e-mail e sua senha."}</p>}
 <button className="submit" disabled={busy}>{en?"Sign in":"Entrar"}</button></form><p className="auth-switch">{en?"New to EvalAgent?":"Primeira vez aqui?"} <Link href="/auth/sign-up">{en?"Create an account":"Criar conta"}</Link></p></>;
}
