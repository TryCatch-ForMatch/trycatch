/**
 * @jest-environment node
 */

import { checkProjectStatus } from '@/lib/check-project-status';
import { logger } from '@/lib/logger';
import { prisma } from '@/lib/prisma';
import { ProjectStatus } from '@prisma/client';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    stackTaken: {
      findFirst: jest.fn(),
      count: jest.fn(),
    },
    project: {
      findUnique: jest.fn(),
      updateMany: jest.fn(),
    },
    projectStack: {
      count: jest.fn(),
    },
  },
}));

jest.mock('@/lib/logger', () => ({
  logger: {
    info: jest.fn(),
    warn: jest.fn(),
  },
}));

describe('checkProjectStatus', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (prisma.project.updateMany as jest.Mock).mockResolvedValue({ count: 1 });
  });

  it('deve registrar aviso quando o projeto não existir', async () => {
    (prisma.stackTaken.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.project.findUnique as jest.Mock).mockResolvedValue(null);

    const response = await checkProjectStatus('project-1');
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.success).toBe(false);
    expect(logger.warn).toHaveBeenCalledWith(
      'Nenhum registro encontrado na tabela StackTaken',
      'checkProjectStatus',
      { projectId: 'project-1' }
    );
    expect(logger.warn).toHaveBeenCalledWith(
      'Projeto não encontrado',
      'checkProjectStatus',
      { projectId: 'project-1' }
    );
  });

  it('deve manter projeto concluído sem atualizar status', async () => {
    (prisma.stackTaken.findFirst as jest.Mock).mockResolvedValue({
      id: 'taken-1',
    });
    (prisma.project.findUnique as jest.Mock).mockResolvedValue({
      status: ProjectStatus.CONCLUIDO,
    });

    const response = await checkProjectStatus('project-2');
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data).toEqual({ status: ProjectStatus.CONCLUIDO });
    expect(prisma.project.updateMany).not.toHaveBeenCalled();
    expect(logger.info).toHaveBeenCalledWith(
      'Projeto já está concluído sem alterações',
      'checkProjectStatus',
      {
        projectId: 'project-2',
        status: ProjectStatus.CONCLUIDO,
      }
    );
  });

  it('deve registrar atualização quando o status mudar', async () => {
    (prisma.stackTaken.findFirst as jest.Mock).mockResolvedValue({
      id: 'taken-1',
    });
    (prisma.project.findUnique as jest.Mock).mockResolvedValue({
      status: ProjectStatus.BUSCANDO,
    });
    (prisma.projectStack.count as jest.Mock).mockResolvedValue(2);
    (prisma.stackTaken.count as jest.Mock).mockResolvedValue(2);

    const result = await checkProjectStatus('project-3');

    expect(result).toEqual({
      totalProjectStack: 2,
      totalStackTaken: 2,
      newStatus: ProjectStatus.EM_ANDAMENTO,
    });
    expect(prisma.project.updateMany).toHaveBeenCalledWith({
      // Só promove se o projeto ainda estiver em BUSCANDO, e a produção
      // começa agora: grava `startedAt` (#1188).
      where: { id: 'project-3', status: ProjectStatus.BUSCANDO },
      data: { status: ProjectStatus.EM_ANDAMENTO, startedAt: expect.any(Date) },
    });
    expect(logger.info).toHaveBeenCalledWith(
      'Contagem de stacks do projeto calculada',
      'checkProjectStatus',
      {
        projectId: 'project-3',
        totalProjectStack: 2,
        totalStackTaken: 2,
      }
    );
    expect(logger.info).toHaveBeenCalledWith(
      'Status do projeto atualizado',
      'checkProjectStatus',
      {
        projectId: 'project-3',
        previousStatus: ProjectStatus.BUSCANDO,
        newStatus: ProjectStatus.EM_ANDAMENTO,
      }
    );
  });

  it('não promove projeto sem nenhuma vaga (#1112)', async () => {
    (prisma.stackTaken.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.project.findUnique as jest.Mock).mockResolvedValue({
      status: ProjectStatus.BUSCANDO,
    });
    (prisma.projectStack.count as jest.Mock).mockResolvedValue(0);
    (prisma.stackTaken.count as jest.Mock).mockResolvedValue(0);

    const result = await checkProjectStatus('project-sem-vagas');

    expect(result).toEqual({
      totalProjectStack: 0,
      totalStackTaken: 0,
      newStatus: ProjectStatus.BUSCANDO,
    });
    expect(prisma.project.updateMany).not.toHaveBeenCalled();
  });

  it('deve registrar manutenção quando o status não mudar', async () => {
    (prisma.stackTaken.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.project.findUnique as jest.Mock).mockResolvedValue({
      status: ProjectStatus.BUSCANDO,
    });
    (prisma.projectStack.count as jest.Mock).mockResolvedValue(3);
    (prisma.stackTaken.count as jest.Mock).mockResolvedValue(1);

    const result = await checkProjectStatus('project-4');

    expect(result).toEqual({
      totalProjectStack: 3,
      totalStackTaken: 1,
      newStatus: ProjectStatus.BUSCANDO,
    });
    expect(prisma.project.updateMany).not.toHaveBeenCalled();
    expect(logger.info).toHaveBeenCalledWith(
      'Status do projeto mantido',
      'checkProjectStatus',
      {
        projectId: 'project-4',
        status: ProjectStatus.BUSCANDO,
      }
    );
  });

  it('não devolve para BUSCANDO um projeto em produção com stack vaga', async () => {
    (prisma.stackTaken.findFirst as jest.Mock).mockResolvedValue({
      id: 'taken-1',
    });
    (prisma.project.findUnique as jest.Mock).mockResolvedValue({
      status: ProjectStatus.EM_ANDAMENTO,
    });
    (prisma.projectStack.count as jest.Mock).mockResolvedValue(3);
    (prisma.stackTaken.count as jest.Mock).mockResolvedValue(1);

    const result = await checkProjectStatus('project-5');

    expect(result).toEqual({
      totalProjectStack: 3,
      totalStackTaken: 1,
      newStatus: ProjectStatus.EM_ANDAMENTO,
    });
    expect(prisma.project.updateMany).not.toHaveBeenCalled();
  });

  it('não regrava quando o status mudou antes da promoção (#1188)', async () => {
    (prisma.stackTaken.findFirst as jest.Mock).mockResolvedValue({ id: 'st' });
    (prisma.project.findUnique as jest.Mock).mockResolvedValue({
      status: ProjectStatus.BUSCANDO,
    });
    (prisma.projectStack.count as jest.Mock).mockResolvedValue(2);
    (prisma.stackTaken.count as jest.Mock).mockResolvedValue(2);
    // O botão "Iniciar produção" chegou antes: nenhuma linha em BUSCANDO.
    (prisma.project.updateMany as jest.Mock).mockResolvedValue({ count: 0 });

    const result = await checkProjectStatus('project-3');

    expect(result).toMatchObject({ newStatus: ProjectStatus.BUSCANDO });
    expect(logger.info).toHaveBeenCalledWith(
      'Promoção ignorada: o status já mudou',
      'checkProjectStatus',
      { projectId: 'project-3' }
    );
  });
});
