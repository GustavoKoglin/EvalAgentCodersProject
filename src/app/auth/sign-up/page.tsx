"use client";
import Link from "next/link";
import { useLanguage } from "@/components/language";
import { GoogleButton } from "@/components/google-button";
import { SignUpForm } from "@/components/sign-up-form";

export default function SignUpPage() {
  const { t, locale } = useLanguage();
  return <>
    <h1>{t("Crie sua conta")}</h1>
    <p className="form-intro">{t("Cadastre-se para compartilhar suas avaliações de produtos.")}</p>
    <GoogleButton />
    <SignUpForm />
    <p className="auth-switch">{locale === "en" ? "Already registered?" : "Já tem conta?"} <Link href="/auth/login">{locale === "en" ? "Sign in" : "Entrar"}</Link></p>
  </>;
}
