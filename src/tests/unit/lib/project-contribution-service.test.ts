/**
 * @jest-environment node
 */

import { listMyContributions } from '@/lib/project-contribution.service';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: { project: { findMany: jest.fn() } },
}));

describe('listMyContributions (#1189)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('busca só projetos concluídos em que a pessoa assumiu stack', async () => {
    (prisma.project.findMany as jest.Mock).mockResolvedValue([]);

    await listMyContributions('user-1');

    expect(prisma.project.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          status: 'CONCLUIDO',
          stacksTaken: { some: { userId: 'user-1' } },
        },
      })
    );
    const { select } = (prisma.project.findMany as jest.Mock).mock.calls[0][0];
    expect(select.contributions.where).toEqual({ userId: 'user-1' });
  });

  it('devolve as skills para marcar e o que a pessoa já preencheu', async () => {
    (prisma.project.findMany as jest.Mock).mockResolvedValue([
      {
        id: 'p1',
        name: 'TryCatch',
        skills: [
          { skill: { id: 'react', name: 'React' } },
          { skill: { id: 'css', name: 'CSS' } },
        ],
        contributions: [
          {
            text: 'Fiz o login.',
            updatedAt: new Date('2026-12-22T10:00:00Z'),
            skills: [{ skillId: 'react' }],
          },
        ],
      },
      {
        id: 'p2',
        name: 'Outro',
        skills: [],
        contributions: [],
      },
    ]);

    const result = await listMyContributions('user-1');

    expect(result).toEqual([
      {
        projectId: 'p1',
        projectName: 'TryCatch',
        availableSkills: [
          { id: 'css', name: 'CSS' },
          { id: 'react', name: 'React' },
        ],
        text: 'Fiz o login.',
        skillIds: ['react'],
        updatedAt: '2026-12-22T10:00:00.000Z',
      },
      {
        projectId: 'p2',
        projectName: 'Outro',
        availableSkills: [],
        text: null,
        skillIds: [],
        updatedAt: null,
      },
    ]);
  });

  it('não devolve a marcação de skill que saiu do projeto', async () => {
    (prisma.project.findMany as jest.Mock).mockResolvedValue([
      {
        id: 'p1',
        name: 'TryCatch',
        skills: [{ skill: { id: 'react', name: 'React' } }],
        contributions: [
          {
            text: null,
            updatedAt: new Date('2026-12-22T10:00:00Z'),
            skills: [{ skillId: 'react' }, { skillId: 'vue' }],
          },
        ],
      },
    ]);

    const [p1] = await listMyContributions('user-1');

    expect(p1.skillIds).toEqual(['react']);
  });
});
