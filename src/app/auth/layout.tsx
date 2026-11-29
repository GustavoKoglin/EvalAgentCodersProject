"use client";
import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import headphones from "../../../public/headphones.jpg";
import { useLanguage } from "@/components/language";
import "./auth.css";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage();
  return <main className="auth-shell">
    <header className="auth-masthead">
      <Link href="/"><Image src="/brand/evalagent.svg" alt="EvalAgent" width={142} height={37} /></Link>
      <Link href="/demonstracao">{t("Explorar a demonstração")}</Link>
    </header>
    <div className="auth-spread">
      <figure className="auth-feature">
        <Image src={headphones} alt={t("Fones de ouvido pretos sobre uma mesa")} fill sizes="(min-width: 850px) 48vw, 0px" priority />
        <figcaption>
          <div className="review-caption"><span>{t("Exemplo de avaliação")}</span>
            <span className="review-rating" aria-label={t("5 de 5 estrelas")}><Star size={16} fill="currentColor" /> 5/5</span>
          </div>
          <blockquote>{t("“O som é nítido, mas o que mais gostei foi do conforto depois de horas de uso.”")}</blockquote>
          <span>{t("Fones de ouvido sem fio")}</span>
        </figcaption>
      </figure>
      <section className="auth-paper"><div className="auth-content">{children}</div></section>
    </div>
  </main>;
}
