import { compare, hash } from "bcryptjs";

const BCRYPT_ROUNDS = 12;

export function hashPassword(password: string) {
  return hash(password, BCRYPT_ROUNDS);
}

export async function verifyPassword(password: string, passwordHash: string) {
  try {
    return await compare(password, passwordHash);
  } catch {
    return false;
  }
}