import { z } from "zod";

const name = z.string().trim().min(1, "Preencha este campo.").max(100, "Use até 100 caracteres.");
const password = z.string().min(8, "Use pelo menos 8 caracteres.").refine(
  value => !value.includes("\0") && new TextEncoder().encode(value).length <= 72,
  "Use uma senha de até 72 bytes, sem caracteres nulos."
);

export const signUpSchema = z.object({
  firstName: name,
  lastName: name,
  email: z.string().trim().toLowerCase().email("Informe um e-mail válido.").max(254, "Use até 254 caracteres."),
  password,
  confirmPassword: z.string().min(1, "Confirme sua senha.")
}).refine(data => data.password === data.confirmPassword, {
  message: "As senhas precisam ser iguais.",
  path: ["confirmPassword"]
});

export type SignUp = z.infer<typeof signUpSchema>;
