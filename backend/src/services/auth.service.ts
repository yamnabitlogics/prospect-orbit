import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";

export async function registerUser(input: { email: string; password: string; name: string }) {
  const passwordHash = await bcrypt.hash(input.password, 10);
  return prisma.user.create({
    data: { email: input.email.toLowerCase(), passwordHash, name: input.name },
    select: { id: true, email: true, name: true, role: true },
  });
}

export async function authenticateUser(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) return null;
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return null;
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}
