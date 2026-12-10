/**
 * @jest-environment node
 */

import { ProjectStatus } from '@prisma/client';
import { getReceivedFeedback } from '@/lib/feedback-received.service';
import { getCorroborations } from '@/lib/feedback-corroborations.service';
import { getFeedbackSummary } from '@/lib/feedback-summary.service';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    stackTaken: { count: jest.fn() },
    feedback: { findMany: jest.fn() },
    user: { findUnique: jest.fn() },
  },
}));

jest.mock('@/lib/feedback-received.service', () => ({
  getReceivedFeedback: jest.fn(),
}));

jest.mock('@/lib/feedback-corroborations.service', () => ({
  getCorroborations: jest.fn(),
}));

const countStacks = prisma.stackTaken.count as jest.Mock;
const findGiven = prisma.feedback.findMany as jest.Mock;
const findUser = prisma.user.findUnique as jest.Mock;
const received = getReceivedFeedback as jest.Mock;
const corroborations = getCorroborations as jest.Mock;

const NOW = new Date('2026-12-10T12:00:00.000Z');

const project = (
  projectId: string,
  status: 'RELEASED' | 'WAITING' | 'CLOSED',
  receivedCount: number
) => ({ projectId, status, receivedCount });

beforeEach(() => {
  jest.clearAllMocks();
  countStacks.mockResolvedValue(1);
  received.mockResolvedValue([]);
  findGiven.mockResolvedValue([]);
  findUser.mockResolvedValue({ showFeedback: false, portfolioPublic: true });
  corroborations.mockResolvedValue([]);
});

describe('getFeedbackSummary', () => {
  it('devolve null para quem nunca participou de projeto concluído', async () => {
    countStacks.mockResolvedValue(0);

    await expect(getFeedbackSummary('me', { now: NOW })).resolves.toBeNull();
    expect(countStacks).toHaveBeenCalledWith({
      where: { userId: 'me', project: { status: ProjectStatus.CONCLUIDO } },
    });
    expect(received).not.toHaveBeenCalled();
  });

  it('soma as recebidas e conta os projetos pela regra da aba Recebidos', async () => {
    received.mockResolvedValue([
      project('p1', 'RELEASED', 4),
      project('p2', 'WAITING', 2),
    ]);

    const summary = await getFeedbackSummary('me', { now: NOW });

    expect(received).toHaveBeenCalledWith('me', { now: NOW });
    expect(summary).toMatchObject({
      receivedCount: 6,
      receivedProjects: 2,
      hasWaiting: true,
      closedProjects: 0,
    });
  });

  it('conta os projetos com o prazo encerrado sem liberação', async () => {
    received.mockResolvedValue([
      project('p1', 'CLOSED', 1),
      project('p2', 'CLOSED', 3),
      project('p3', 'RELEASED', 2),
    ]);

    const summary = await getFeedbackSummary('me', { now: NOW });

    expect(summary).toMatchObject({ hasWaiting: false, closedProjects: 2 });
  });

  it('conta as avaliações enviadas e em quantos projetos, sem as ocultadas', async () => {
    findGiven.mockResolvedValue([
      { projectId: 'p1' },
      { projectId: 'p1' },
      { projectId: 'p2' },
    ]);

    const summary = await getFeedbackSummary('me', { now: NOW });

    expect(findGiven).toHaveBeenCalledWith({
      where: { fromUserId: 'me', hiddenByAdmin: false },
      select: { projectId: true },
    });
    expect(summary).toMatchObject({ givenCount: 3, givenProjects: 2 });
  });

  it('traz as escolhas do portfólio da pessoa', async () => {
    findUser.mockResolvedValue({ showFeedback: true, portfolioPublic: false });

    const summary = await getFeedbackSummary('me', { now: NOW });

    expect(findUser).toHaveBeenCalledWith({
      where: { id: 'me' },
      select: { showFeedback: true, portfolioPublic: true },
    });
    expect(summary).toMatchObject({
      showFeedback: true,
      portfolioPublic: false,
    });
  });

  it('com nada recebido nem enviado, devolve contagens zeradas', async () => {
    const summary = await getFeedbackSummary('me', { now: NOW });

    expect(summary).toEqual({
      receivedCount: 0,
      receivedProjects: 0,
      givenCount: 0,
      givenProjects: 0,
      hasWaiting: false,
      closedProjects: 0,
      showFeedback: false,
      portfolioPublic: true,
      topCorroborations: [],
    });
  });

  it('traz até 3 comportamentos, na ordem da agregação do portfólio', async () => {
    const all = [
      { attribute: 'ENTREGA_O_COMBINADO', people: 5, projects: 3 },
      { attribute: 'APOIA_A_EQUIPE', people: 4, projects: 2 },
      { attribute: 'COMUNICA_IMPEDIMENTOS', people: 3, projects: 2 },
      { attribute: 'RECEBE_REVISAO', people: 3, projects: 1 },
    ];
    corroborations.mockResolvedValue(all);

    const summary = await getFeedbackSummary('me', { now: NOW });

    expect(corroborations).toHaveBeenCalledWith('me');
    expect(summary?.topCorroborations).toEqual(all.slice(0, 3));
  });

  it('traz os comportamentos mesmo com a seção Feedback desligada no portfólio', async () => {
    findUser.mockResolvedValue({ showFeedback: false, portfolioPublic: false });
    corroborations.mockResolvedValue([
      { attribute: 'ENTREGA_O_COMBINADO', people: 3, projects: 1 },
    ]);

    const summary = await getFeedbackSummary('me', { now: NOW });

    expect(summary?.topCorroborations).toHaveLength(1);
  });
});
