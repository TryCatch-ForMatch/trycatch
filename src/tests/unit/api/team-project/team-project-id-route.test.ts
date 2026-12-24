/**
 * @jest-environment node
 */

import { DELETE, PUT } from '@/app/api/team-project/[id]/route';
import { MESSAGES } from '@/constants/messages';
import { checkAuth } from '@/lib/check-auth';
import { checkProjectStatus } from '@/lib/check-project-status';
import { prisma } from '@/lib/prisma';
import { ProjectStatus } from '@prisma/client';
import { NextRequest } from 'next/server';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    $transaction: jest.fn(),
    project: {
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    projectSkill: {
      deleteMany: jest.fn(),
    },
    projectStack: {
      create: jest.fn(),
      delete: jest.fn(),
      deleteMany: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
    },
    stackTaken: {
      deleteMany: jest.fn(),
    },
  },
}));

jest.mock('@/lib/check-auth', () => ({
  checkAuth: jest.fn(),
}));

jest.mock('@/lib/check-project-status', () => ({
  checkProjectStatus: jest.fn(),
}));

jest.mock('@/lib/logger', () => ({
  logger: {
    error: jest.fn(),
  },
}));

const projectId = 'project-123456789012345678';
const ownerId = 'owner-1';

const validPayload = {
  name: 'Projeto TryCatch',
  description: 'Descrição atualizada do projeto.',
  deadline: '2026-12-31T23:59:59.000Z',
  totalValue: 10000,
  skills: ['skill-1', 'skill-2'],
  github: 'https://github.com/TryCatch-ForMatch/trycatch',
  stacks: [
    { stackId: 'stack-1', percentage: 60 },
    { stackId: 'stack-2', percentage: 40 },
  ],
};

const existingProject = (overrides = {}) => ({
  id: projectId,
  ownerId,
  name: validPayload.name,
  description: 'Descrição original do projeto.',
  deadline: new Date(validPayload.deadline),
  totalValue: validPayload.totalValue,
  status: ProjectStatus.EM_ANDAMENTO,
  skills: [{ skillId: 'skill-1' }, { skillId: 'skill-2' }],
  stacks: [
    { id: 'project-stack-1', stackId: 'stack-1', percentage: 60 },
    { id: 'project-stack-2', stackId: 'stack-2', percentage: 40 },
  ],
  stacksTaken: [],
  ...overrides,
});

const createRequest = (body: unknown) =>
  ({
    json: async () => body,
  }) as NextRequest;

const createContext = () => ({
  params: Promise.resolve({ id: projectId }),
});

const authorizeOwner = () => {
  (checkAuth as jest.Mock).mockResolvedValue({
    authorized: true,
    session: {
      user: { id: ownerId, role: 'USER' },
    },
  });
};

const authorizeAs = (who: 'owner' | 'admin') => {
  (checkAuth as jest.Mock).mockResolvedValue({
    authorized: true,
    session: {
      user:
        who === 'owner'
          ? { id: ownerId, role: 'USER' }
          : { id: 'admin-1', role: 'ADMIN' },
    },
  });
};

const completedProject = () =>
  existingProject({
    status: ProjectStatus.CONCLUIDO,
    completedAt: new Date('2026-12-01T00:00:00.000Z'),
    stacksTaken: [{ id: 'stack-taken-1' }],
  });

describe('PUT /api/team-project/[id]', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    authorizeOwner();
    (prisma.project.findUnique as jest.Mock).mockResolvedValue(
      existingProject()
    );
    (prisma.projectStack.findMany as jest.Mock).mockResolvedValue([
      { id: 'project-stack-1', stackId: 'stack-1', percentage: 60 },
      { id: 'project-stack-2', stackId: 'stack-2', percentage: 40 },
    ]);
    (prisma.project.update as jest.Mock).mockResolvedValue({
      id: projectId,
      ...validPayload,
    });
    (prisma.$transaction as jest.Mock).mockImplementation(async (callback) =>
      callback(prisma)
    );
    (checkProjectStatus as jest.Mock).mockResolvedValue(null);
  });

  it('permite atualizar descrição quando existe StackTaken sem mudança estrutural', async () => {
    (prisma.project.findUnique as jest.Mock).mockResolvedValue(
      existingProject({
        stacksTaken: [{ id: 'stack-taken-1' }],
      })
    );

    const response = await PUT(createRequest(validPayload), createContext());
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.id).toBe(projectId);
    expect(prisma.$transaction).toHaveBeenCalledWith(expect.any(Function));
    expect(prisma.project.update).toHaveBeenCalledWith({
      where: { id: projectId },
      data: {
        name: validPayload.name,
        description: validPayload.description,
        deadline: new Date(validPayload.deadline),
        totalValue: validPayload.totalValue,
        github: validPayload.github,
        skills: {
          deleteMany: {},
          create: validPayload.skills.map((skillId) => ({
            skill: { connect: { id: skillId } },
          })),
        },
      },
    });
  });

  // Estes três testes cobrem o bloqueio de edição estrutural após a formação da
  // equipe, que está TEMPORARIAMENTE DESATIVADO na rota — veja a constante
  // BLOQUEAR_EDICAO_APOS_FORMACAO_DE_EQUIPE em
  // src/app/api/team-project/[id]/route.ts.
  //
  // Ficam como `skip` de propósito: descrevem o comportamento esperado quando a
  // regra voltar, e servem de ponto de partida para quem for reativá-la.
  it.skip('bloqueia alteração de name após formação da equipe', async () => {
    (prisma.project.findUnique as jest.Mock).mockResolvedValue(
      existingProject({
        stacksTaken: [{ id: 'stack-taken-1' }],
      })
    );

    const response = await PUT(
      createRequest({ ...validPayload, name: 'Novo nome' }),
      createContext()
    );
    const body = await response.json();

    expect(response.status).toBe(403);
    expect(body).toMatchObject({
      success: false,
      message: MESSAGES.AUTH.UNAUTHORIZED,
    });
    expect(body.errors).toContain(
      'Não é permitido alterar estrutura do projeto após formação da equipe.'
    );
    expect(prisma.project.update).not.toHaveBeenCalled();
  });

  it.skip('bloqueia alteração de skills após formação da equipe', async () => {
    (prisma.project.findUnique as jest.Mock).mockResolvedValue(
      existingProject({
        stacksTaken: [{ id: 'stack-taken-1' }],
      })
    );

    const response = await PUT(
      createRequest({ ...validPayload, skills: ['skill-1', 'skill-3'] }),
      createContext()
    );

    expect(response.status).toBe(403);
    expect(prisma.project.update).not.toHaveBeenCalled();
  });

  it.skip('bloqueia alteração de stacks após formação da equipe', async () => {
    (prisma.project.findUnique as jest.Mock).mockResolvedValue(
      existingProject({
        stacksTaken: [{ id: 'stack-taken-1' }],
      })
    );

    const response = await PUT(
      createRequest({
        ...validPayload,
        stacks: [
          { stackId: 'stack-1', percentage: 50 },
          { stackId: 'stack-2', percentage: 50 },
        ],
      }),
      createContext()
    );

    expect(response.status).toBe(403);
    expect(prisma.project.update).not.toHaveBeenCalled();
  });

  it('edita sem valor e sem percentual, mantendo o que já está gravado', async () => {
    const semValor: Partial<typeof validPayload> = { ...validPayload };
    delete semValor.totalValue;

    // A rota só devolve undefined sem sessão; aqui sempre há uma.
    const response = (await PUT(
      createRequest({
        ...semValor,
        stacks: [{ stackId: 'stack-1' }, { stackId: 'stack-2' }],
      }),
      createContext()
    ))!;

    expect(response.status).toBe(200);
    const { data } = (prisma.project.update as jest.Mock).mock.calls[0][0];
    expect(data.totalValue).toBeUndefined();
    expect(prisma.projectStack.update).not.toHaveBeenCalled();
    expect(prisma.projectStack.create).not.toHaveBeenCalled();
    expect(prisma.projectStack.delete).not.toHaveBeenCalled();
  });

  it('cria uma segunda vaga da mesma stack sem mexer na que já existe (#1102)', async () => {
    const response = (await PUT(
      createRequest({
        ...validPayload,
        stacks: [
          { id: null, stackId: 'stack-1' },
          { id: 'project-stack-1', stackId: 'stack-1' },
          { id: 'project-stack-2', stackId: 'stack-2' },
        ],
      }),
      createContext()
    ))!;

    expect(response.status).toBe(200);
    expect(prisma.projectStack.create).toHaveBeenCalledTimes(1);
    expect(prisma.projectStack.create).toHaveBeenCalledWith({
      data: { projectId, stackId: 'stack-1', percentage: 0 },
    });
    expect(prisma.projectStack.delete).not.toHaveBeenCalled();
    expect(prisma.stackTaken.deleteMany).not.toHaveBeenCalled();
  });

  it('recusa vaga que não pertence ao projeto', async () => {
    const response = (await PUT(
      createRequest({
        ...validPayload,
        stacks: [{ id: 'vaga-de-outro-projeto', stackId: 'stack-1' }],
      }),
      createContext()
    ))!;

    expect(response.status).toBe(400);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('não muda o status pela edição, mesmo quando o corpo traz CONCLUIDO (#1022)', async () => {
    (prisma.project.findUnique as jest.Mock).mockResolvedValue(
      existingProject({ status: ProjectStatus.BUSCANDO })
    );

    const response = (await PUT(
      createRequest({ ...validPayload, status: ProjectStatus.CONCLUIDO }),
      createContext()
    ))!;

    expect(response.status).toBe(200);
    const { data } = (prisma.project.update as jest.Mock).mock.calls[0][0];
    expect(data).not.toHaveProperty('status');
    expect(data).not.toHaveProperty('completedAt');
  });

  it('projeto concluído não volta a outro status pela edição (#1022)', async () => {
    (prisma.project.findUnique as jest.Mock).mockResolvedValue(
      existingProject({
        status: ProjectStatus.CONCLUIDO,
        completedAt: new Date('2026-12-01T00:00:00.000Z'),
      })
    );

    const response = (await PUT(
      createRequest({ ...validPayload, status: ProjectStatus.EM_ANDAMENTO }),
      createContext()
    ))!;

    expect(response.status).toBe(200);
    const { data } = (prisma.project.update as jest.Mock).mock.calls[0][0];
    expect(data).not.toHaveProperty('status');
    expect(data).not.toHaveProperty('completedAt');
  });

  it('responde com o status e a data de início gravados depois do recálculo', async () => {
    (prisma.project.findUnique as jest.Mock)
      .mockResolvedValueOnce(
        existingProject({ status: ProjectStatus.BUSCANDO })
      )
      .mockResolvedValueOnce({
        status: ProjectStatus.EM_ANDAMENTO,
        startedAt: new Date('2026-12-22T15:00:00.000Z'),
      });
    (prisma.project.update as jest.Mock).mockResolvedValue({
      id: projectId,
      status: ProjectStatus.BUSCANDO,
      startedAt: null,
    });

    const response = (await PUT(createRequest(validPayload), createContext()))!;
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(checkProjectStatus).toHaveBeenCalledWith(projectId);
    expect(body.status).toBe(ProjectStatus.EM_ANDAMENTO);
    // A promoção grava `startedAt` (#1188): a resposta traz a data gravada.
    expect(body.startedAt).toBe('2026-12-22T15:00:00.000Z');
  });

  it.each([
    ['sem `stacks`', undefined],
    ['com `stacks` vazio', []],
  ])(
    'recusa a edição %s e não apaga nenhuma vaga (#1112)',
    async (_case, stacks) => {
      const response = (await PUT(
        createRequest({ ...validPayload, stacks }),
        createContext()
      ))!;
      const body = await response.json();

      expect(response.status).toBe(400);
      expect(body.message).toBe(MESSAGES.GENERAL.INVALID_DATA);
      expect(prisma.$transaction).not.toHaveBeenCalled();
      expect(prisma.projectStack.delete).not.toHaveBeenCalled();
      expect(prisma.stackTaken.deleteMany).not.toHaveBeenCalled();
    }
  );

  describe('projeto concluído tem as vagas congeladas (#985)', () => {
    beforeEach(() => {
      (prisma.project.findUnique as jest.Mock).mockResolvedValue(
        completedProject()
      );
    });

    it.each([
      ['remover uma vaga', [{ id: 'project-stack-1', stackId: 'stack-1' }]],
      [
        'adicionar uma vaga',
        [
          { id: 'project-stack-1', stackId: 'stack-1' },
          { id: 'project-stack-2', stackId: 'stack-2' },
          { id: null, stackId: 'stack-3' },
        ],
      ],
      [
        'mudar o percentual de uma vaga',
        [
          { id: 'project-stack-1', stackId: 'stack-1', percentage: 50 },
          { id: 'project-stack-2', stackId: 'stack-2', percentage: 50 },
        ],
      ],
    ])('recusa %s, para o owner e para o ADMIN', async (_case, stacks) => {
      for (const who of ['owner', 'admin'] as const) {
        jest.clearAllMocks();
        authorizeAs(who);
        (prisma.project.findUnique as jest.Mock).mockResolvedValue(
          completedProject()
        );

        const response = (await PUT(
          createRequest({ ...validPayload, stacks }),
          createContext()
        ))!;
        const body = await response.json();

        expect(response.status).toBe(400);
        expect(body.message).toBe(MESSAGES.PROJECT.COMPLETED_STACKS_LOCKED);
        expect(prisma.$transaction).not.toHaveBeenCalled();
        expect(prisma.stackTaken.deleteMany).not.toHaveBeenCalled();
      }
    });

    it('continua editando os outros campos quando as vagas não mudam', async () => {
      const response = (await PUT(
        createRequest({
          ...validPayload,
          description: 'Descrição depois da conclusão.',
          stacks: [
            { id: 'project-stack-1', stackId: 'stack-1' },
            { id: 'project-stack-2', stackId: 'stack-2' },
          ],
        }),
        createContext()
      ))!;

      expect(response.status).toBe(200);
      const { data } = (prisma.project.update as jest.Mock).mock.calls[0][0];
      expect(data.description).toBe('Descrição depois da conclusão.');
      expect(prisma.projectStack.findMany).not.toHaveBeenCalled();
      expect(prisma.projectStack.delete).not.toHaveBeenCalled();
      expect(prisma.stackTaken.deleteMany).not.toHaveBeenCalled();
    });

    it('edita os links do projeto concluído (#1146)', async () => {
      const response = (await PUT(
        createRequest({
          ...validPayload,
          github: 'https://github.com/time/projeto',
          siteUrl: 'https://projeto.vercel.app',
          stacks: [
            { id: 'project-stack-1', stackId: 'stack-1' },
            { id: 'project-stack-2', stackId: 'stack-2' },
          ],
        }),
        createContext()
      ))!;

      expect(response.status).toBe(200);
      const { data } = (prisma.project.update as jest.Mock).mock.calls[0][0];
      expect(data.github).toBe('https://github.com/time/projeto');
      expect(data.siteUrl).toBe('https://projeto.vercel.app');
    });
  });

  describe('link do projeto publicado (#1146)', () => {
    it('grava o link enviado; vazio vira null', async () => {
      await PUT(
        createRequest({ ...validPayload, siteUrl: 'https://trycatch.app' }),
        createContext()
      );
      await PUT(
        createRequest({ ...validPayload, siteUrl: '' }),
        createContext()
      );

      const calls = (prisma.project.update as jest.Mock).mock.calls;
      expect(calls[0][0].data.siteUrl).toBe('https://trycatch.app');
      expect(calls[1][0].data.siteUrl).toBeNull();
    });

    it('sem o campo, não mexe no link gravado', async () => {
      await PUT(createRequest(validPayload), createContext());

      const { data } = (prisma.project.update as jest.Mock).mock.calls[0][0];
      expect(data).not.toHaveProperty('siteUrl');
    });

    it.each([
      ['github', 'javascript:alert(1)'],
      ['siteUrl', 'javascript:alert(1)'],
      ['siteUrl', 'ftp://exemplo.com'],
    ])('recusa %s que não começa com http ou https', async (field, value) => {
      const response = (await PUT(
        createRequest({ ...validPayload, [field]: value }),
        createContext()
      ))!;

      expect(response.status).toBe(400);
      expect(prisma.project.update).not.toHaveBeenCalled();
    });
  });
});

describe('DELETE /api/team-project/[id]', () => {
  const remove = async () =>
    (await DELETE({} as NextRequest, createContext()))!;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it.each(['owner', 'admin'] as const)(
    'recusa excluir projeto concluído, mesmo para o %s (#985)',
    async (who) => {
      authorizeAs(who);
      (prisma.project.findUnique as jest.Mock).mockResolvedValue(
        completedProject()
      );

      const response = await remove();
      const body = await response.json();

      expect(response.status).toBe(400);
      expect(body.message).toBe(MESSAGES.PROJECT.COMPLETED_CANNOT_DELETE);
      expect(prisma.projectSkill.deleteMany).not.toHaveBeenCalled();
      expect(prisma.projectStack.deleteMany).not.toHaveBeenCalled();
      expect(prisma.project.delete).not.toHaveBeenCalled();
    }
  );

  it.each([ProjectStatus.BUSCANDO, ProjectStatus.EM_ANDAMENTO])(
    'o owner exclui projeto %s',
    async (status) => {
      authorizeAs('owner');
      (prisma.project.findUnique as jest.Mock).mockResolvedValue(
        existingProject({ status })
      );

      const response = await remove();

      expect(response.status).toBe(200);
      expect(prisma.project.delete).toHaveBeenCalledWith({
        where: { id: projectId },
      });
    }
  );

  it('responde 403 a quem não é owner nem ADMIN antes de olhar o status', async () => {
    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: true,
      session: { user: { id: 'outra-pessoa', role: 'USER' } },
    });
    (prisma.project.findUnique as jest.Mock).mockResolvedValue(
      completedProject()
    );

    const response = await remove();

    expect(response.status).toBe(403);
    expect(prisma.project.delete).not.toHaveBeenCalled();
  });
});
