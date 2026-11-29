"use client";
import { useLanguage } from "@/components/language";
import { SessionMenu } from "@/components/session-menu";
import Image from "next/image";
import Link from "next/link";
import { Catalog } from "./catalog";

export default function DemoPage() {
  const { t } = useLanguage();
  return <main className="demo-page"><header><Link href="/auth/sign-up"><Image src="/brand/evalagent.svg" alt="EvalAgent" width={155} height={40} /></Link><SessionMenu/></header>
    <h1>{t("Laboratório de avaliações")}</h1><p className="form-intro">{t("Escolha ou cadastre um produto para avaliar.")}</p><Catalog /></main>;
}
