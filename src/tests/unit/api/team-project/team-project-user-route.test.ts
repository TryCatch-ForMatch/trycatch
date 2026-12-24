/**
 * @jest-environment node
 */

import { GET, PATCH } from '@/app/api/team-project/user/route';
import { MESSAGES } from '@/constants/messages';
import { checkAuth } from '@/lib/check-auth';
import { logger } from '@/lib/logger';
import { checkProjectStatus } from '@/lib/check-project-status';
import { prisma } from '@/lib/prisma';
import { ProjectStatus } from '@prisma/client';
import { NextRequest } from 'next/server';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    $transaction: jest.fn(),
    project: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      findUniqueOrThrow: jest.fn(),
      updateMany: jest.fn(),
    },
    projectStack: {
      count: jest.fn(),
    },
    stackTaken: {
      count: jest.fn(),
      findMany: jest.fn(),
    },
  },
}));

jest.mock('@/lib/check-auth', () => ({
  checkAuth: jest.fn(),
}));

jest.mock('@/lib/check-project-status', () => ({
  checkProjectStatus: jest.fn(),
}));

const projectId = 'project-123456789012345678';
const ownerId = 'owner-1';

const createRequest = (body: unknown) =>
  ({
    json: async () => body,
  }) as NextRequest;

jest.mock('@/lib/logger', () => ({
  logger: {
    error: jest.fn(),
  },
}));

const authorizeUser = (id = ownerId, role = 'USER') => {
  (checkAuth as jest.Mock).mockResolvedValue({
    authorized: true,
    session: {
      user: { id, role },
    },
  });
};

const mockProject = (overrides = {}) => ({
  id: projectId,
  ownerId,
  status: ProjectStatus.EM_ANDAMENTO,
  ...overrides,
});

describe('GET /api/team-project/user', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    authorizeUser();
  });

  it('deve retornar os projetos criados e assumidos com o status', async () => {
    (prisma.project.findMany as jest.Mock).mockResolvedValue([
      {
        id: projectId,
        name: 'Projeto',
        description: 'Descrição',
        deadline: new Date('2026-12-31T00:00:00.000Z'),
        status: ProjectStatus.EM_ANDAMENTO,
        ownerId,
        github: null,
        siteUrl: null,
        completedAt: null,
        skills: [],
        stacksTaken: [],
        _count: { stacks: 2, stacksTaken: 1 },
      },
    ]);

    const response = await GET();
    const body = await response?.json();

    expect(response?.status).toBe(200);
    expect(body.createdProjects).toHaveLength(1);
    expect(body.createdProjects[0].status).toBe(ProjectStatus.EM_ANDAMENTO);
    expect(body.joinedProjects).toEqual([]);
  });

  it('deve registrar erro estruturado quando a busca falhar', async () => {
    (prisma.project.findMany as jest.Mock).mockRejectedValue(
      new Error('Database error')
    );

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body.success).toBe(false);
    expect(logger.error).toHaveBeenCalledWith(
      'Erro ao buscar projetos do usuário',
      'GET /api/team-project/user',
      { error: 'Database error' }
    );
  });
});

describe('PATCH /api/team-project/user', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    authorizeUser();

    (prisma.project.findUnique as jest.Mock).mockResolvedValue(mockProject());
    (prisma.projectStack as jest.Mock).count.mockResolvedValue(2);
    (prisma.stackTaken.count as jest.Mock).mockResolvedValue(2);

    (prisma.project.updateMany as jest.Mock).mockResolvedValue({ count: 1 });
    (prisma.project.findUniqueOrThrow as jest.Mock).mockResolvedValue(
      mockProject({ status: ProjectStatus.CONCLUIDO })
    );

    (prisma.$transaction as jest.Mock).mockImplementation(async (callback) =>
      callback(prisma)
    );

    (checkProjectStatus as jest.Mock).mockResolvedValue(null);
  });

  it('conclui projeto quando owner, status e stacks são elegíveis', async () => {
    const response = await PATCH(
      createRequest({
        id: projectId,
        status: ProjectStatus.CONCLUIDO,
      })
    );

    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.status).toBe(ProjectStatus.CONCLUIDO);

    expect(prisma.$transaction).toHaveBeenCalledWith(expect.any(Function));

    expect(prisma.project.updateMany).toHaveBeenCalledWith({
      where: { id: projectId, status: ProjectStatus.EM_ANDAMENTO },
      data: { status: ProjectStatus.CONCLUIDO, completedAt: expect.any(Date) },
    });

    expect(checkProjectStatus).toHaveBeenCalledWith(projectId);
  });

  it('registra a data de conclusão no momento em que o projeto é concluído', async () => {
    jest.useFakeTimers({ now: new Date('2026-12-01T12:00:00.000Z') });

    try {
      await PATCH(
        createRequest({
          id: projectId,
          status: ProjectStatus.CONCLUIDO,
        })
      );
    } finally {
      jest.useRealTimers();
    }

    const { data } = (prisma.project.updateMany as jest.Mock).mock.calls[0][0];
    expect(data.completedAt).toEqual(new Date('2026-12-01T12:00:00.000Z'));
  });

  it('deixa o ADMIN concluir, com a mesma data de conclusão', async () => {
    authorizeUser('admin-1', 'ADMIN');

    // A rota só devolve undefined sem sessão; aqui sempre há uma.
    const response = (await PATCH(
      createRequest({
        id: projectId,
        status: ProjectStatus.CONCLUIDO,
      })
    ))!;

    expect(response.status).toBe(200);
    expect(prisma.project.updateMany).toHaveBeenCalledWith({
      where: { id: projectId, status: ProjectStatus.EM_ANDAMENTO },
      data: { status: ProjectStatus.CONCLUIDO, completedAt: expect.any(Date) },
    });
  });

  it('aplica ao ADMIN as mesmas regras: com stack pendente, recusa', async () => {
    authorizeUser('admin-1', 'ADMIN');
    (prisma.stackTaken.count as jest.Mock).mockResolvedValue(1);

    // A rota só devolve undefined sem sessão; aqui sempre há uma.
    const response = (await PATCH(
      createRequest({
        id: projectId,
        status: ProjectStatus.CONCLUIDO,
      })
    ))!;

    expect(response.status).toBe(400);
    expect(prisma.project.updateMany).not.toHaveBeenCalled();
  });

  it('aplica ao ADMIN as mesmas regras: fora de EM_ANDAMENTO, recusa', async () => {
    authorizeUser('admin-1', 'ADMIN');
    (prisma.project.findUnique as jest.Mock).mockResolvedValue(
      mockProject({ status: ProjectStatus.BUSCANDO })
    );

    // A rota só devolve undefined sem sessão; aqui sempre há uma.
    const response = (await PATCH(
      createRequest({
        id: projectId,
        status: ProjectStatus.CONCLUIDO,
      })
    ))!;

    expect(response.status).toBe(400);
    expect(prisma.project.updateMany).not.toHaveBeenCalled();
  });

  it('bloqueia conclusão quando usuário não é owner', async () => {
    authorizeUser('user-2');

    const response = await PATCH(
      createRequest({
        id: projectId,
        status: ProjectStatus.CONCLUIDO,
      })
    );

    const body = await response.json();

    expect(response.status).toBe(403);

    expect(body).toMatchObject({
      success: false,
      message: MESSAGES.AUTH.UNAUTHORIZED,
    });

    expect(prisma.project.updateMany).not.toHaveBeenCalled();
  });

  it('bloqueia a volta manual para BUSCANDO', async () => {
    const response = await PATCH(
      createRequest({
        id: projectId,
        status: ProjectStatus.BUSCANDO,
      })
    );

    const body = await response.json();

    expect(response.status).toBe(400);

    expect(body).toMatchObject({
      success: false,
      message: MESSAGES.GENERAL.INVALID_DATA,
    });

    expect(prisma.project.updateMany).not.toHaveBeenCalled();
  });

  it('bloqueia conclusão quando projeto não está EM_ANDAMENTO', async () => {
    (prisma.project.findUnique as jest.Mock).mockResolvedValue(
      mockProject({
        status: ProjectStatus.BUSCANDO,
      })
    );

    const response = await PATCH(
      createRequest({
        id: projectId,
        status: ProjectStatus.CONCLUIDO,
      })
    );

    const body = await response.json();

    expect(response.status).toBe(400);

    expect(body.errors).toContain(
      'Projeto só pode ser concluído em status EM_ANDAMENTO.'
    );

    expect(prisma.project.updateMany).not.toHaveBeenCalled();
  });

  it('bloqueia conclusão quando existem stacks não assumidas', async () => {
    (prisma.projectStack.count as jest.Mock).mockResolvedValue(3);
    (prisma.stackTaken.count as jest.Mock).mockResolvedValue(2);

    const response = await PATCH(
      createRequest({
        id: projectId,
        status: ProjectStatus.CONCLUIDO,
      })
    );

    const body = await response.json();

    expect(response.status).toBe(400);

    expect(body.errors).toContain(
      'Todas as stacks devem estar assumidas para concluir.'
    );

    expect(prisma.project.updateMany).not.toHaveBeenCalled();
  });

  it('não regrava a data quando outra conclusão já entrou', async () => {
    (prisma.project.updateMany as jest.Mock).mockResolvedValue({ count: 0 });

    const response = (await PATCH(
      createRequest({
        id: projectId,
        status: ProjectStatus.CONCLUIDO,
      })
    )) as Response;

    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.errors).toContain(
      'Projeto só pode ser concluído em status EM_ANDAMENTO.'
    );
    expect(prisma.project.findUniqueOrThrow).not.toHaveBeenCalled();
    expect(checkProjectStatus).not.toHaveBeenCalled();
  });

  it('deve registrar erro estruturado quando atualização falhar', async () => {
    (prisma.project.updateMany as jest.Mock).mockRejectedValue(
      new Error('Update failed')
    );

    const response = await PATCH(
      createRequest({
        id: projectId,
        status: ProjectStatus.CONCLUIDO,
      })
    );

    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body.success).toBe(false);

    expect(logger.error).toHaveBeenCalledWith(
      'Erro ao alterar status do projeto',
      'PATCH /api/team-project/user',
      {
        error: 'Update failed',
      }
    );
  });

  describe('iniciar a produção (EM_ANDAMENTO)', () => {
    const start = async () =>
      // A rota só devolve undefined sem sessão; aqui sempre há uma.
      (await PATCH(
        createRequest({ id: projectId, status: ProjectStatus.EM_ANDAMENTO })
      ))!;

    beforeEach(() => {
      (prisma.project.findUnique as jest.Mock).mockResolvedValue(
        mockProject({ status: ProjectStatus.BUSCANDO })
      );
      (prisma.projectStack.count as jest.Mock).mockResolvedValue(3);
      (prisma.stackTaken.count as jest.Mock).mockResolvedValue(1);
      (prisma.project.findUniqueOrThrow as jest.Mock).mockResolvedValue(
        mockProject({ status: ProjectStatus.EM_ANDAMENTO })
      );
    });

    it('deixa o owner iniciar com a equipe incompleta, gravando o início e sem data de conclusão', async () => {
      const response = await start();

      expect(response.status).toBe(200);
      // Iniciar grava `startedAt` (#1188), nunca `completedAt`.
      expect(prisma.project.updateMany).toHaveBeenCalledWith({
        where: { id: projectId, status: ProjectStatus.BUSCANDO },
        data: {
          status: ProjectStatus.EM_ANDAMENTO,
          startedAt: expect.any(Date),
        },
      });
    });

    it('deixa o ADMIN iniciar, mesmo sem ser o owner', async () => {
      authorizeUser('admin-1', 'ADMIN');

      const response = await start();

      expect(response.status).toBe(200);
      expect(prisma.project.updateMany).toHaveBeenCalled();
    });

    it('bloqueia quem não é owner nem ADMIN', async () => {
      authorizeUser('user-2');

      const response = await start();

      expect(response.status).toBe(403);
      expect(prisma.project.updateMany).not.toHaveBeenCalled();
    });

    it('exige pelo menos uma stack assumida', async () => {
      (prisma.stackTaken.count as jest.Mock).mockResolvedValue(0);

      const response = await start();
      const body = await response.json();

      expect(response.status).toBe(400);
      expect(body.errors).toContain(
        'Pelo menos uma stack precisa estar assumida para iniciar a produção.'
      );
      expect(prisma.project.updateMany).not.toHaveBeenCalled();
    });

    it('só inicia projeto em BUSCANDO', async () => {
      (prisma.project.findUnique as jest.Mock).mockResolvedValue(
        mockProject({ status: ProjectStatus.EM_ANDAMENTO })
      );

      const response = await start();
      const body = await response.json();

      expect(response.status).toBe(400);
      expect(body.errors).toContain(
        'Só um projeto em BUSCANDO pode iniciar a produção.'
      );
      expect(prisma.project.updateMany).not.toHaveBeenCalled();
    });

    it('recusa quando outra mudança de status entrou antes', async () => {
      (prisma.project.updateMany as jest.Mock).mockResolvedValue({ count: 0 });

      const response = await start();
      const body = await response.json();

      expect(response.status).toBe(400);
      expect(body.errors).toContain(
        'Só um projeto em BUSCANDO pode iniciar a produção.'
      );
    });
  });
});
