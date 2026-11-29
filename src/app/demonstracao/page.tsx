"use client";
import { useLanguage } from "@/components/language";
import Link from "next/link";
import { Catalog } from "./catalog";

export default function DemoPage() {
  const { t } = useLanguage();
  return <main className="demo-page"><header><Link href="/auth/sign-up">Ressonar</Link><Link href="/auth/sign-up">{t("Criar conta")}</Link></header>
    <h1>{t("Laboratório de avaliações")}</h1><p className="form-intro">{t("Escolha ou cadastre um produto para avaliar.")}</p><Catalog /></main>;
}
