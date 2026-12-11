/**
 * @jest-environment node
 */

import { GET } from '@/app/api/team-project/summary/route';
import { checkAuth } from '@/lib/check-auth';
import { prisma } from '@/lib/prisma';
import { ProjectStatus } from '@prisma/client';

jest.mock('@/lib/prisma', () => ({
  prisma: { project: { findMany: jest.fn() } },
}));

jest.mock('@/lib/check-auth', () => ({
  checkAuth: jest.fn(),
}));

const project = (status: ProjectStatus) => ({
  id: `p-${status}`,
  name: 'Projeto X',
  description: 'Descrição',
  deadline: new Date('2026-12-31T00:00:00.000Z'),
  status,
  skills: [{ skill: { id: 's1', name: 'React', iconUrl: null } }],
  stacks: [{ id: 'ps1' }, { id: 'ps2' }],
  stacksTaken: [{ id: 'tk1' }],
});

describe('GET /api/team-project/summary', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: true,
      session: { user: { id: 'u1', role: 'USER' } },
    });
  });

  it('devolve o status de cada projeto, para o card mostrar o ícone certo', async () => {
    (prisma.project.findMany as jest.Mock).mockResolvedValue([
      project(ProjectStatus.BUSCANDO),
      project(ProjectStatus.EM_ANDAMENTO),
      project(ProjectStatus.CONCLUIDO),
    ]);

    // A rota só devolve undefined sem sessão; aqui sempre há uma.
    const response = (await GET())!;
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.map((p: { status: string }) => p.status)).toEqual([
      'BUSCANDO',
      'EM_ANDAMENTO',
      'CONCLUIDO',
    ]);
    expect(body[0]).toMatchObject({
      deadline: '2026-12-31T00:00:00.000Z',
      skills: [{ id: 's1', name: 'React', iconUrl: null }],
      stacksFilled: 1,
      stacksTotal: 2,
    });
  });

  it('não consulta o banco sem sessão', async () => {
    const denied = new Response(null, { status: 401 });
    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: false,
      response: denied,
    });

    const response = await GET();

    expect(response).toBe(denied);
    expect(prisma.project.findMany).not.toHaveBeenCalled();
  });
});
