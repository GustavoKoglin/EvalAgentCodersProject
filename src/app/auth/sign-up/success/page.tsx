import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";

export const metadata: Metadata = { title: "Conta criada · Ressonar" };

export default function SuccessPage() {
  return <div className="success">
    <div className="success-icon"><Check size={30} aria-hidden="true" /></div>
    <h1>Conta criada!</h1>
    <p className="form-intro">Seu cadastro na Ressonar foi concluído. Obrigado por fazer parte da nossa comunidade de avaliações.</p>
    <p><Link className="demo-link" href="/demonstracao">Avaliar um produto</Link></p><br /><Link className="return-link" href="/auth/sign-up">Voltar ao cadastro</Link>
  </div>;
}
