import type { Prisma } from '@prisma/client';

/**
 * Campos de uma pessoa que podem aparecer para outras pessoas logadas quando
 * ela é citada em outro recurso (quem assumiu a stack, quem tem a skill).
 *
 * O e-mail fica de fora: ele só aparece por escolha da pessoa (`showEmail`,
 * `perfis-usuario.md`). Papel, conta ativa e preferências também. A senha já
 * sai de todas as consultas pelo `omit` global de `src/lib/prisma.ts`.
 */
export const PUBLIC_USER_SELECT = {
  id: true,
  name: true,
  avatar: true,
} as const satisfies Prisma.UserSelect;
