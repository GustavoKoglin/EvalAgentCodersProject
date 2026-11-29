"use client";
import { useLanguage } from "@/components/language";
import Image from "next/image";
import { Star } from "lucide-react";
import headphones from "../../../../public/headphones.jpg";

export default function RegistrationLayout({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage();
  return <main className="registration">
    <aside className="showcase" aria-label={t("Sobre a Ressonar")}>
      <div className="brand"><Image src="/brand/ressonar.svg" alt="Ressonar" width={170} height={44} /></div>
      <div className="showcase-content">
        <p className="statement">{t("Cada produto tem")}<br />{t("uma história.")}</p>
        <p className="showcase-copy">{t("Compartilhe como os produtos funcionam no seu dia a dia.")}</p>
        <figure className="review">
          <div className="product-photo">
            <Image src={headphones} alt={t("Fones de ouvido pretos sobre uma mesa")} sizes="(min-width: 900px) 410px, 1px" preload />
          </div>
          <figcaption>
            <div className="review-meta"><span>{t("Exemplo de avaliação")}</span>
              <span className="stars" aria-label={t("5 de 5 estrelas")}>{[1,2,3,4,5].map(i => <Star key={i} size={13} fill="currentColor" aria-hidden="true" />)}</span>
            </div>
            <blockquote>{t("“O som é nítido, mas o que mais gostei foi do conforto depois de horas de uso.”")}</blockquote>
            <span className="product-name">{t("Fones de ouvido sem fio")}</span>
          </figcaption>
        </figure>
      </div>
    </aside>
    <section className="form-panel" aria-label={t("Cadastro")}><div className="form-wrap">{children}</div></section>
  </main>;
}
