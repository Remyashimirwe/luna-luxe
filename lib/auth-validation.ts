import { z } from "zod";

const email = z
  .string()
  .trim()
  .max(254)
  .email()
  .transform((value) => value.toLowerCase());

export const signInSchema = z.object({
  email,
  password: z.string().min(1).max(64),
});

export const signUpSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email,
  password: z.string().min(8).max(64),
});

export function passwordFitsBcrypt(password: string) {
  return Buffer.byteLength(password, "utf8") <= 72;
}