"use client";
import { useLanguage } from "@/components/language";
import { GoogleButton } from "@/components/google-button";
import Link from "next/link";
import { SignUpForm } from "@/components/sign-up-form";

export default function SignUpPage() {
  const { t,locale } = useLanguage();
  return <>
    <h1>{t("Crie sua conta")}</h1>
    <p className="form-intro">{t("Cadastre-se para compartilhar suas avaliações de produtos.")}</p>
    <SignUpForm /><GoogleButton/><p><Link className="demo-link" href="/auth/login">{locale==="en"?"Already registered? Sign in":"Já tem conta? Entrar"}</Link></p><Link href="/demonstracao" className="demo-link">{t("Explorar a demonstração")}</Link>
  </>;
}
