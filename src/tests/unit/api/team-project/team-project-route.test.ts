/**
 * @jest-environment node
 */

import { ProjectStatus } from '@prisma/client';
import { NextRequest } from 'next/server';

import { POST } from '@/app/api/team-project/route';
import { MESSAGES } from '@/constants/messages';
import { checkAuth } from '@/lib/check-auth';
import { prisma } from '@/lib/prisma';
import { ROLE_GROUPS } from '@/lib/roles';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    project: {
      create: jest.fn(),
    },
  },
}));

jest.mock('@/lib/check-auth', () => ({
  checkAuth: jest.fn(),
}));

jest.mock('@/lib/check-project-status', () => ({
  checkProjectStatus: jest.fn(),
}));

const validPayload = {
  name: 'Projeto TryCatch',
  description: 'Projeto para validar regras do domínio Project.',
  deadline: '2026-12-31T23:59:59.000Z',
  totalValue: 10000,
  skills: ['skill-1', 'skill-2'],
  stacks: [
    {
      stackId: 'stack-1',
      percentage: 60,
    },
    {
      stackId: 'stack-2',
      percentage: 40,
    },
  ],
  github: 'https://github.com/TryCatch-ForMatch/trycatch',
};

function createRequest(payload: unknown) {
  return {
    json: async () => payload,
  } as unknown as NextRequest;
}

function authorizeUser() {
  (checkAuth as jest.Mock).mockResolvedValue({
    authorized: true,
    session: {
      user: {
        id: 'user-1',
        role: 'USER',
      },
    },
  });
}

describe('POST /api/team-project', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    authorizeUser();
  });

  it('deve criar projeto quando os dados forem válidos', async () => {
    const createdProject = {
      id: 'project-1',
      ownerId: 'user-1',
      name: validPayload.name,
      description: validPayload.description,
      deadline: new Date(validPayload.deadline),
      totalValue: validPayload.totalValue,
      status: ProjectStatus.BUSCANDO,
      github: validPayload.github,
    };

    (prisma.project.create as jest.Mock).mockResolvedValue(createdProject);

    const response = (await POST(createRequest(validPayload))) as Response;
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body).toEqual({
      success: true,
      message: MESSAGES.PROJECT.CREATED,
      data: {
        ...createdProject,
        deadline: validPayload.deadline,
      },
      errors: null,
    });

    expect(checkAuth).toHaveBeenCalledWith({
      allowedRoles: ROLE_GROUPS.ALL,
    });
    expect(prisma.project.create).toHaveBeenCalledWith({
      data: {
        ownerId: 'user-1',
        name: validPayload.name,
        description: validPayload.description,
        deadline: new Date(validPayload.deadline),
        totalValue: validPayload.totalValue,
        status: ProjectStatus.BUSCANDO,
        github: validPayload.github,
        siteUrl: null,
        skills: {
          create: [
            {
              skill: {
                connect: {
                  id: 'skill-1',
                },
              },
            },
            {
              skill: {
                connect: {
                  id: 'skill-2',
                },
              },
            },
          ],
        },
        stacks: {
          create: [
            {
              stack: {
                connect: {
                  id: 'stack-1',
                },
              },
              percentage: 60,
            },
            {
              stack: {
                connect: {
                  id: 'stack-2',
                },
              },
              percentage: 40,
            },
          ],
        },
      },
    });
  });

  it.each([ProjectStatus.EM_ANDAMENTO, ProjectStatus.CONCLUIDO])(
    'cria como BUSCANDO mesmo quando o corpo traz o status %s (#1022)',
    async (status) => {
      (prisma.project.create as jest.Mock).mockResolvedValue({
        id: 'project-1',
      });

      const response = (await POST(
        createRequest({ ...validPayload, status })
      )) as Response;

      expect(response.status).toBe(201);
      const { data } = (prisma.project.create as jest.Mock).mock.calls[0][0];
      expect(data.status).toBe(ProjectStatus.BUSCANDO);
      expect(data).not.toHaveProperty('completedAt');
    }
  );

  it('deve converter github vazio para null ao criar projeto', async () => {
    const payload = {
      ...validPayload,
      github: '',
    };
    const createdProject = {
      id: 'project-1',
      ownerId: 'user-1',
      github: null,
    };

    (prisma.project.create as jest.Mock).mockResolvedValue(createdProject);

    const response = (await POST(createRequest(payload))) as Response;

    expect(response.status).toBe(201);
    expect(prisma.project.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          github: null,
        }),
      })
    );
  });

  it('grava o link do projeto publicado; vazio vira null (#1146)', async () => {
    (prisma.project.create as jest.Mock).mockResolvedValue({ id: 'p1' });

    await POST(
      createRequest({ ...validPayload, siteUrl: 'https://trycatch.app' })
    );
    await POST(createRequest({ ...validPayload, siteUrl: '' }));

    const calls = (prisma.project.create as jest.Mock).mock.calls;
    expect(calls[0][0].data.siteUrl).toBe('https://trycatch.app');
    expect(calls[1][0].data.siteUrl).toBeNull();
  });

  it.each([
    ['github', 'javascript:alert(1)'],
    ['github', 'ftp://exemplo.com/repo'],
    ['siteUrl', 'javascript:alert(1)'],
    ['siteUrl', 'mailto:time@exemplo.com'],
  ])(
    'recusa %s que não começa com http ou https (#1146)',
    async (field, value) => {
      const response = (await POST(
        createRequest({ ...validPayload, [field]: value })
      )) as Response;

      expect(response.status).toBe(400);
      expect(prisma.project.create).not.toHaveBeenCalled();
    }
  );

  it('deve bloquear criação com payload inválido', async () => {
    const response = (await POST(
      createRequest({
        ...validPayload,
        name: '',
        deadline: 'data-invalida',
      })
    )) as Response;
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.message).toBe(MESSAGES.GENERAL.INVALID_DATA);
    expect(body.errors.name._errors).toContain('O nome é obrigatório');
    expect(body.errors.deadline._errors).toContain('Data inválida');
    expect(prisma.project.create).not.toHaveBeenCalled();
  });

  it.each([
    ['sem `stacks`', undefined],
    ['com `stacks` vazio', []],
  ])('recusa criar projeto %s (#1112)', async (_case, stacks) => {
    const response = (await POST(
      createRequest({ ...validPayload, stacks })
    )) as Response;
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.message).toBe(MESSAGES.GENERAL.INVALID_DATA);
    expect(prisma.project.create).not.toHaveBeenCalled();
  });

  it('deve bloquear stack com percentual fora do intervalo permitido', async () => {
    const response = (await POST(
      createRequest({
        ...validPayload,
        stacks: [
          {
            stackId: 'stack-1',
            percentage: 101,
          },
        ],
      })
    )) as Response;
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.message).toBe(MESSAGES.GENERAL.INVALID_DATA);
    expect(body.errors.stacks[0].percentage._errors).toContain(
      'Too big: expected number to be <=100'
    );
    expect(prisma.project.create).not.toHaveBeenCalled();
  });

  it('deve bloquear usuário não autenticado', async () => {
    const authResponse = Response.json(
      { error: 'Não autenticado' },
      { status: 401 }
    );

    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: false,
      response: authResponse,
    });

    const response = (await POST(createRequest(validPayload))) as Response;

    expect(response.status).toBe(401);
    expect(prisma.project.create).not.toHaveBeenCalled();
  });

  it('cria o projeto sem valor e sem percentual, gravando 0 nos dois', async () => {
    (prisma.project.create as jest.Mock).mockResolvedValue({ id: 'project-1' });
    const semValor: Partial<typeof validPayload> = { ...validPayload };
    delete semValor.totalValue;

    const response = (await POST(
      createRequest({
        ...semValor,
        stacks: [{ stackId: 'stack-1' }, { stackId: 'stack-2' }],
      })
    )) as Response;

    expect(response.status).toBe(201);
    const { data } = (prisma.project.create as jest.Mock).mock.calls[0][0];
    expect(data.totalValue).toBe(0);
    expect(
      data.stacks.create.map((s: { percentage: number }) => s.percentage)
    ).toEqual([0, 0]);
  });
});
