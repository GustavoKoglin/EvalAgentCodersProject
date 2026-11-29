import type { Metadata } from "next";
import Link from "next/link";
import { Demo } from "./demo";
export const metadata: Metadata = {title:"Laboratório de avaliações · Ressonar"};
export default function DemoPage() {
  return <main className="demo-page"><header><Link href="/auth/sign-up">Ressonar</Link><Link href="/auth/sign-up">Criar conta</Link></header>
    <h1>Laboratório de avaliações</h1><p className="form-intro">Avalie os fones de ouvido e acompanhe o resultado das automações.</p><Demo /></main>;
}
