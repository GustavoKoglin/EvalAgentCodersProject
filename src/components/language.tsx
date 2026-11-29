"use client";
import { createContext, useContext, useState } from "react";
import en from "@/lib/english.json";

type Language = "pt-BR" | "en";
const LanguageContext = createContext<Language>("pt-BR");
export function useLanguage() {
  const locale = useContext(LanguageContext);
  return { locale, t: (pt:string) => locale === "en" ? ((en as Record<string,string>)[pt] ?? pt) : pt };
}
export function LanguageProvider({initial, children}:{initial:Language; children:React.ReactNode}) {
  const [locale,setLocale] = useState(initial);
  function change(value:Language) {
    setLocale(value);
    document.documentElement.lang=value;
    document.cookie="ressonar_lang="+value+"; Path=/; Max-Age=31536000; SameSite=Lax";
    document.title=value==="en"?"EvalAgent · Product reviews":"EvalAgent · Avaliações de produtos";
  }
  return <LanguageContext.Provider value={locale}><nav className="language" aria-label={locale==="en"?"Language":"Idioma"}>
    <select aria-label={locale==="en"?"Language":"Idioma"} value={locale} onChange={e=>change(e.target.value as Language)}><option value="pt-BR">Português</option><option value="en">English</option></select>
  </nav>{children}</LanguageContext.Provider>;
}
