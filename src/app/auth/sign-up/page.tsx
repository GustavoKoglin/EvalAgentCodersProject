"use client";
import { useLanguage } from "@/components/language";
import Link from "next/link";
import { SignUpForm } from "@/components/sign-up-form";

export default function SignUpPage() {
  const { t } = useLanguage();
  return <>
    <h1>{t("Crie sua conta")}</h1>
    <p className="form-intro">{t("Cadastre-se para compartilhar suas avaliações de produtos.")}</p>
    <SignUpForm /><Link href="/demonstracao" className="demo-link">{t("Explorar a demonstração")}</Link>
  </>;
}
