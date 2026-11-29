import Link from "next/link";
import { SignUpForm } from "@/components/sign-up-form";

export default function SignUpPage() {
  return <>
    <h1>Crie sua conta</h1>
    <p className="form-intro">Cadastre-se para compartilhar suas avaliações de produtos.</p>
    <SignUpForm /><Link href="/demonstracao" className="demo-link">Explorar a demonstração</Link>
  </>;
}
