import { prisma } from "../lib/prisma.js";
import { encryptSecret, decryptSecret } from "../lib/crypto.js";

export async function setSetting(userId: string | null, key: string, value: string) {
  const valueEnc = encryptSecret(value);
  if (userId) {
    return prisma.setting.upsert({
      where: { userId_key: { userId, key } },
      create: { userId, key, valueEnc },
      update: { valueEnc },
    });
  }
  return prisma.setting.upsert({
    where: { userId_key: { userId: "", key } },
    create: { userId: null, key, valueEnc },
    update: { valueEnc },
  });
}

export async function getSetting(userId: string | null, key: string): Promise<string | null> {
  const row = await prisma.setting.findFirst({
    where: userId ? { userId, key } : { userId: null, key },
  });
  if (!row) return null;
  return decryptSecret(row.valueEnc);
}

export async function listSettings(userId: string) {
  const rows = await prisma.setting.findMany({ where: { OR: [{ userId }, { userId: null }] } });
  return rows.map((r) => ({ key: r.key, hasValue: Boolean(r.valueEnc), scope: r.userId ? "user" : "global" }));
}
