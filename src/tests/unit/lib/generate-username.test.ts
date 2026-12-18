/**
 * @jest-environment node
 */

import { generateUniqueUsername } from '@/lib/generate-username';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
    },
  },
}));

const findUnique = prisma.user.findUnique as jest.Mock;

// Simula o banco: os nomes da lista já estão em uso.
function takenUsernames(isTaken: (userName: string) => boolean) {
  findUnique.mockImplementation(
    async ({ where }: { where: { userName: string } }) =>
      isTaken(where.userName) ? { id: 'existente' } : null
  );
}

const checkedUsernames = () =>
  findUnique.mock.calls.map(([args]) => args.where.userName as string);

describe('generateUniqueUsername (#1129)', () => {
  beforeEach(() => {
    findUnique.mockReset();
  });

  it('usa o nome sem acentos, em minúsculas e com hífens quando está livre', async () => {
    takenUsernames(() => false);

    await expect(
      generateUniqueUsername('  Maria José  da Silva ')
    ).resolves.toBe('maria-jose-da-silva');
  });

  it('não deixa hífen no começo, no fim nem repetido', async () => {
    takenUsernames(() => false);

    await expect(generateUniqueUsername('😀 Ana - Paula 🚀')).resolves.toBe(
      'ana-paula'
    );
  });

  it('usa "usuario" quando o nome não tem letra nem número', async () => {
    takenUsernames(() => false);

    await expect(generateUniqueUsername('😀😀')).resolves.toBe('usuario');
  });

  it('acrescenta um sufixo de 3 dígitos quando o nome está em uso', async () => {
    takenUsernames((userName) => userName === 'maria');

    await expect(generateUniqueUsername('Maria')).resolves.toMatch(
      /^maria-[1-9]\d{2}$/
    );
  });

  it('passa para um sufixo longo quando os sufixos curtos estão ocupados', async () => {
    takenUsernames((userName) => /^maria(-\d{3})?$/.test(userName));

    await expect(generateUniqueUsername('Maria')).resolves.toMatch(
      /^maria-[0-9a-f]{8}$/
    );
    // 1 consulta do nome base + 10 com sufixo curto + 1 com sufixo longo
    expect(findUnique).toHaveBeenCalledTimes(12);
  });

  it('termina com erro quando nenhum nome está livre', async () => {
    takenUsernames(() => true);

    await expect(generateUniqueUsername('Maria')).rejects.toThrow(
      'Não foi possível gerar um nome de usuário único'
    );
    // 1 + 10 curtos + 5 longos: o número de consultas é limitado
    expect(findUnique).toHaveBeenCalledTimes(16);
    expect(checkedUsernames().every((name) => name.startsWith('maria'))).toBe(
      true
    );
  });
});
