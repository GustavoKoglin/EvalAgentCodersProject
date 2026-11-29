import { cookies } from "next/headers";
import { LanguageProvider } from "@/components/language";
import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource/instrument-serif/400.css";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  if ((await cookies()).get("ressonar_lang")?.value === "en") return { title: "EvalAgent · Product reviews", description: "Create your account and share your product reviews." };
  return {
  title: "EvalAgent · Avaliações de produtos",
  description: "Crie sua conta na plataforma de avaliações de produtos EvalAgent.",
};

}
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = (await cookies()).get("ressonar_lang")?.value === "en" ? "en" : "pt-BR";
  return <html lang={locale}><body><LanguageProvider initial={locale}>{children}</LanguageProvider></body></html>;
}
