"use client";
import { useLanguage } from "@/components/language";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { QueryClient, useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { signUpSchema, type SignUp } from "@/lib/sign-up";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

const fields = [
  { key: "firstName", label: "Nome", autocomplete: "given-name", placeholder: "Seu nome" },
  { key: "lastName", label: "Sobrenome", autocomplete: "family-name", placeholder: "Seu sobrenome" },
  { key: "email", label: "E-mail", autocomplete: "email", placeholder: "voce@exemplo.com" },
  { key: "password", label: "Senha", autocomplete: "new-password", placeholder: "Pelo menos 8 caracteres" },
  { key: "confirmPassword", label: "Confirmar senha", autocomplete: "new-password", placeholder: "Repita sua senha" }
] as const;

async function registerAccount(data: SignUp) {
  let response;
  try {
    response = await fetch("/api/v1/sign-up", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
  } catch {
    throw new Error("Confira sua conexão e tente novamente.");
  }
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error || "Não foi possível criar a conta. Tente novamente.");
  }
}

export function SignUpForm() {
  const { t, locale } = useLanguage();
  const router = useRouter();
  const [client] = useState(() => new QueryClient());
  const [visible, setVisible] = useState<Record<string, boolean>>({});
  const { register, handleSubmit, formState: { errors } } = useForm<SignUp>({
    resolver: zodResolver(signUpSchema)
  });
  const mutation = useMutation({
    mutationFn: registerAccount,
    retry: false,
    gcTime: 0,
    onSuccess: () => router.replace("/auth/sign-up/success")
  }, client);

  return <form className="signup-form" noValidate onSubmit={handleSubmit(values => mutation.mutate(values))}>
    {fields.map(({ key, label, autocomplete, placeholder }) => {
      const secret = key === "password" || key === "confirmPassword";
      const error = errors[key]?.message;
      return <div className={key === "firstName" || key === "lastName" ? "field half" : "field"} key={key}>
        <Label htmlFor={key}>{t(label)}</Label>
        <div className="input-wrap">
          <Input id={key} type={secret && !visible[key] ? "password" : key === "email" ? "email" : "text"}
            autoComplete={autocomplete} placeholder={t(placeholder)} required
            className={secret ? "has-toggle" : ""} aria-invalid={!!error}
            aria-describedby={error ? key + "-error" : undefined} {...register(key)} />
          {secret && <button className="eye" type="button" aria-label={t(label) + (locale === "en" ? (visible[key] ? ", hide" : ", show") : (visible[key] ? ", ocultar" : ", mostrar"))}
            aria-pressed={!!visible[key]} onClick={() => setVisible(v => ({ ...v, [key]: !v[key] }))}>
            {visible[key] ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>}
        </div>
        {error && <p className="field-error" id={key + "-error"} role="alert">{t(error)}</p>}
      </div>;
    })}
    {mutation.isError && <p role="alert" className="server-error">{t(mutation.error.message)}</p>}
    <Button className="submit" type="submit" disabled={mutation.isPending || mutation.isSuccess}>
      {mutation.isPending && <LoaderCircle className="spin" aria-hidden="true" />}
      {t(mutation.isPending ? "Criando conta…" : mutation.isSuccess ? "Conta criada" : "Criar conta")}
    </Button>
  </form>;
}
