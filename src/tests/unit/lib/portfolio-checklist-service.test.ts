/**
 * @jest-environment node
 */

import {
  getPortfolioChecklist,
  getPortfolioOverview,
} from '@/lib/portfolio-checklist.service';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: { user: { findUnique: jest.fn() } },
}));

const findUnique = prisma.user.findUnique as jest.Mock;

const user = (overrides = {}) => ({
  userName: 'luana',
  portfolioPublic: true,
  bio: 'Dev frontend',
  avatar: 'https://res.cloudinary.com/x/avatar.png',
  github: 'https://github.com/luana',
  linkedin: 'https://linkedin.com/in/luana',
  _count: { skills: 3, certificates: 1 },
  ...overrides,
});

const byKey = async (overrides = {}) => {
  findUnique.mockResolvedValue(user(overrides));
  const items = await getPortfolioChecklist('luana');
  return Object.fromEntries(items.map((item) => [item.key, item]));
};

describe('getPortfolioChecklist (#635)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('busca só os dados da própria pessoa', async () => {
    findUnique.mockResolvedValue(user());

    await getPortfolioChecklist('luana');

    expect(findUnique).toHaveBeenCalledWith({
      where: { id: 'luana' },
      select: {
        userName: true,
        portfolioPublic: true,
        bio: true,
        avatar: true,
        github: true,
        linkedin: true,
        _count: { select: { skills: true, certificates: true } },
      },
    });
  });

  it('devolve os quatro itens, em ordem, sem percentual', async () => {
    findUnique.mockResolvedValue(user());

    const items = await getPortfolioChecklist('luana');

    expect(items).toEqual([
      { key: 'BIO_AND_AVATAR', done: true, href: '/dashboard/portfolio' },
      { key: 'GITHUB_AND_LINKEDIN', done: true, href: '/dashboard/portfolio' },
      { key: 'SKILLS', done: true, href: '/dashboard/portfolio' },
      { key: 'CERTIFICATE', done: true, href: '/dashboard/portfolio' },
    ]);
  });

  it('sem foto, o item de bio e foto falta e leva para Perfil', async () => {
    const items = await byKey({ avatar: null });

    expect(items.BIO_AND_AVATAR).toEqual({
      key: 'BIO_AND_AVATAR',
      done: false,
      href: '/dashboard/profile',
    });
  });

  it('com foto e sem bio (ou só espaços), falta e leva para Meu portfólio', async () => {
    expect((await byKey({ bio: null })).BIO_AND_AVATAR).toEqual({
      key: 'BIO_AND_AVATAR',
      done: false,
      href: '/dashboard/portfolio',
    });
    expect((await byKey({ bio: '   ' })).BIO_AND_AVATAR.done).toBe(false);
  });

  it('GitHub e LinkedIn só contam com os dois preenchidos', async () => {
    expect((await byKey({ linkedin: null })).GITHUB_AND_LINKEDIN.done).toBe(
      false
    );
    expect((await byKey({ github: '' })).GITHUB_AND_LINKEDIN.done).toBe(false);
  });

  it('sem skills ou sem certificado, os itens faltam', async () => {
    const items = await byKey({ _count: { skills: 0, certificates: 0 } });

    expect(items.SKILLS.done).toBe(false);
    expect(items.CERTIFICATE.done).toBe(false);
  });

  it('pessoa inexistente gera erro', async () => {
    findUnique.mockResolvedValue(null);

    await expect(getPortfolioChecklist('ninguem')).rejects.toThrow(
      'Usuário não encontrado'
    );
  });
});

describe('getPortfolioOverview (#1162)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('devolve a visibilidade, o username e a mesma lista do checklist', async () => {
    findUnique.mockResolvedValue(user({ portfolioPublic: false }));

    const overview = await getPortfolioOverview('luana');

    expect(overview.username).toBe('luana');
    expect(overview.portfolioPublic).toBe(false);
    expect(overview.checklist.map(({ key }) => key)).toEqual([
      'BIO_AND_AVATAR',
      'GITHUB_AND_LINKEDIN',
      'SKILLS',
      'CERTIFICATE',
    ]);
  });

  it('conta sem username devolve null', async () => {
    findUnique.mockResolvedValue(user({ userName: null }));

    expect((await getPortfolioOverview('luana')).username).toBeNull();
  });
});
