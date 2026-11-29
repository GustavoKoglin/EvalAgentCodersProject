"use client";
import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/components/language";
import "./auth.css";

const distribution = [6, 2, 1, 1, 0];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const { t, locale } = useLanguage();
  const en = locale === "en";
  return <main className="auth-shell">
    <header className="auth-masthead">
      <Link href="/"><Image src="/brand/evalagent.svg" alt="EvalAgent" width={142} height={37} /></Link>
      <Link href="/demonstracao">{t("Explorar a demonstração")}</Link>
    </header>
    <div className="auth-spread">
      <section className="auth-paper"><div className="auth-content">{children}</div></section>
      <aside className="auth-feature">
        <div className="auth-story">
          <h2>{en ? "Every product has more than one point of view." : "Todo produto tem mais de um ponto de vista."}</h2>
          <p>{en ? "Explore the ratings and read what shaped each review." : "Explore as notas e descubra o que pesou em cada avaliação."}</p>
        </div>
        <figure className="rating-sample">
          <figcaption>{en ? "Example rating distribution" : "Exemplo de distribuição de notas"}</figcaption>
          <div className="sample-summary"><strong>{en ? "4.3" : "4,3"}</strong><span>/ 5<br/>{en ? "10 reviews" : "10 avaliações"}</span></div>
          <ol>{distribution.map((count, index) => <li key={index}>
            <span>{5 - index} ★</span>
            <div className="rating-track" aria-hidden="true"><i style={{ width: count * 10 + "%" }} /></div>
            <span>{count}</span>
          </li>)}</ol>
        </figure>
      </aside>
    </div>
  </main>;
}
