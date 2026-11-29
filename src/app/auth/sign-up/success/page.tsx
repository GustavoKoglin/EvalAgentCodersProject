"use client";
import { useLanguage } from "@/components/language";
import Link from "next/link";
import { Check } from "lucide-react";



export default function SuccessPage() {
  const { t } = useLanguage();
  return <div className="success">
    <div className="success-icon"><Check size={30} aria-hidden="true" /></div>
    <h1>{t("Conta criada!")}</h1>
    <p className="form-intro">{t("Seu cadastro no EvalAgent foi concluído. Obrigado por fazer parte da nossa comunidade de avaliações.")}</p>
    <p><Link className="demo-link" href="/demonstracao">{t("Avaliar um produto")}</Link></p><br /><Link className="return-link" href="/auth/sign-up">{t("Voltar ao cadastro")}</Link>
  </div>;
}
