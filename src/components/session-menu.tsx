"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {useLanguage} from "./language";
export function SessionMenu(){
 const en=useLanguage().locale==="en";
 const [user,setUser]=useState<{first_name:string}|null>(null);
 useEffect(()=>{fetch("/api/auth/session",{cache:"no-store"}).then(r=>r.json()).then(data=>setUser(data.user)).catch(()=>{});},[]);
 if(!user)return <Link href="/auth/login">{en?"Sign in":"Entrar"}</Link>;
 return <div>{user.first_name} · <button onClick={async()=>{const r=await fetch("/api/auth/session",{method:"DELETE"});if(r.ok)setUser(null);}}>{en?"Sign out":"Sair"}</button></div>;
}
