import { randomInt, randomUUID } from 'node:crypto';
import { prisma } from '@/lib/prisma';

// Nome usado quando o nome da pessoa não tem nenhuma letra ou número
// aproveitável (por exemplo, só emojis).
const FALLBACK_USERNAME = 'usuario';

// Tentativas com sufixo curto (100 a 999) antes de passar para o sufixo longo.
const SHORT_SUFFIX_ATTEMPTS = 10;

// Tentativas com sufixo longo (8 caracteres hexadecimais). A chance de todas
// colidirem é desprezível; o limite só garante que a função sempre termina.
const LONG_SUFFIX_ATTEMPTS = 5;

function slugifyName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

async function isAvailable(userName: string): Promise<boolean> {
  const user = await prisma.user.findUnique({ where: { userName } });
  return !user;
}

export async function generateUniqueUsername(name: string): Promise<string> {
  const baseUsername = slugifyName(name) || FALLBACK_USERNAME;

  if (await isAvailable(baseUsername)) {
    return baseUsername;
  }

  for (let attempt = 0; attempt < SHORT_SUFFIX_ATTEMPTS; attempt++) {
    const username = `${baseUsername}-${randomInt(100, 1000)}`;
    if (await isAvailable(username)) {
      return username;
    }
  }

  for (let attempt = 0; attempt < LONG_SUFFIX_ATTEMPTS; attempt++) {
    const username = `${baseUsername}-${randomUUID().slice(0, 8)}`;
    if (await isAvailable(username)) {
      return username;
    }
  }

  throw new Error('Não foi possível gerar um nome de usuário único');
}
