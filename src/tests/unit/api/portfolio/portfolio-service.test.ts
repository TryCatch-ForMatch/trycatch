import { TextEncoder, TextDecoder } from 'util';

Object.defineProperty(global, 'TextEncoder', {
  value: TextEncoder,
  writable: true,
});

Object.defineProperty(global, 'TextDecoder', {
  value: TextDecoder,
  writable: true,
});

jest.mock('@prisma/client', () => ({
  ProjectStatus: {
    EM_ANDAMENTO: 'EM_ANDAMENTO',
    CONCLUIDO: 'CONCLUIDO',
  },
}));

jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
    },
    projectSkill: {
      groupBy: jest.fn(),
    },
  },
}));

const mockGetCorroborations = jest.fn();
jest.mock('@/lib/feedback-corroborations.service', () => ({
  getCorroborations: (...args: unknown[]) => mockGetCorroborations(...args),
}));

let ProjectStatus: typeof import('@prisma/client').ProjectStatus;
let prisma: {
  user: { findUnique: jest.Mock };
  projectSkill: { groupBy: jest.Mock };
};
let getPublicPortfolio: (username: string) => Promise<{
  projects?: Array<{
    projectName: string;
    stacks: Array<{ stackName: string }>;
    status?: string;
  }>;
  feedback?: Array<{
    id: string;
    comment: string | null;
    projectName: string;
    givenBy: string | null;
  }>;
  corroborations?: Array<{
    attribute: string;
    people: number;
    projects: number;
  }>;
  certificates?: Array<{ id: string; date: string }>;
  headline?: string;
  openToWork?: true;
  workModes?: string[];
  location?: string;
  skills: Array<{ id: string; name: string; projects: number }>;
}>;

beforeAll(async () => {
  ({ ProjectStatus } = await import('@prisma/client'));
  ({ prisma } = await import('@/lib/prisma'));
  ({ getPublicPortfolio } = await import('@/lib/portfolio.service'));
});

describe('getPublicPortfolio', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetCorroborations.mockResolvedValue([]);
    prisma.projectSkill.groupBy.mockResolvedValue([]);
  });

  it('should include projects in progress when the user assumed stacks there', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      userName: 'user-1',
      name: 'Test User',
      bio: null,
      avatar: null,
      isActive: true,
      portfolioPublic: true,
      openToWork: false,
      workModes: [],
      location: null,
      showEmail: false,
      showGithub: false,
      showLinkedin: false,
      showCertificates: false,
      showProjects: true,
      showFeedback: false,
      email: null,
      github: null,
      linkedin: null,
      skills: [],
      stacksTaken: [
        {
          stackId: 'stack-1',
          stack: { name: 'Frontend' },
          project: {
            id: 'project-1',
            name: 'Projeto em andamento',
            description: 'Descrição',
            deadline: new Date('2026-08-01T00:00:00.000Z'),
            status: ProjectStatus.EM_ANDAMENTO,
          },
        },
        {
          stackId: 'stack-2',
          stack: { name: 'Backend' },
          project: {
            id: 'project-2',
            name: 'Projeto concluído',
            description: 'Descrição 2',
            deadline: new Date('2025-01-01T00:00:00.000Z'),
            status: ProjectStatus.CONCLUIDO,
          },
        },
      ],
      certificates: [],
      feedbacksReceived: [],
    });

    const response = await getPublicPortfolio('user-1');

    expect(response.projects).toHaveLength(2);
    expect(response.projects?.[0].projectName).toBe('Projeto em andamento');
    expect(response.projects?.[0].stacks[0].stackName).toBe('Frontend');
    expect(response.projects?.[0]).toHaveProperty(
      'status',
      ProjectStatus.EM_ANDAMENTO
    );
  });

  it('devolve o GitHub e o link publicado de cada projeto, em andamento ou concluído (#1146)', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      userName: 'user-1',
      name: 'Test User',
      bio: null,
      avatar: null,
      isActive: true,
      portfolioPublic: true,
      openToWork: false,
      workModes: [],
      location: null,
      showEmail: false,
      showGithub: false,
      showLinkedin: false,
      showCertificates: false,
      showProjects: true,
      showFeedback: false,
      email: null,
      github: null,
      linkedin: null,
      skills: [],
      stacksTaken: [
        {
          stackId: 'stack-1',
          stack: { name: 'Frontend' },
          project: {
            id: 'project-1',
            name: 'Em andamento',
            description: 'Descrição',
            deadline: new Date('2026-08-01T00:00:00.000Z'),
            status: ProjectStatus.EM_ANDAMENTO,
            github: 'https://github.com/time/em-andamento',
            siteUrl: null,
          },
        },
        {
          stackId: 'stack-2',
          stack: { name: 'Backend' },
          project: {
            id: 'project-2',
            name: 'Concluído',
            description: 'Descrição 2',
            deadline: new Date('2025-01-01T00:00:00.000Z'),
            status: ProjectStatus.CONCLUIDO,
            github: 'https://github.com/time/concluido',
            siteUrl: 'https://concluido.vercel.app',
          },
        },
      ],
      certificates: [],
      feedbacksReceived: [],
    });

    const response = await getPublicPortfolio('user-1');

    expect(response.projects?.[0]).toMatchObject({
      github: 'https://github.com/time/em-andamento',
      siteUrl: null,
    });
    expect(response.projects?.[1]).toMatchObject({
      github: 'https://github.com/time/concluido',
      siteUrl: 'https://concluido.vercel.app',
    });
    const { select } = (prisma.user.findUnique as jest.Mock).mock.calls[0][0];
    expect(select.stacksTaken.select.project.select).toMatchObject({
      github: true,
      siteUrl: true,
    });
  });

  describe('feedback público', () => {
    beforeEach(() => {
      mockGetCorroborations.mockResolvedValue([
        { attribute: 'ENTREGA_O_COMBINADO', people: 3, projects: 1 },
      ]);
    });

    const userWithFeedback = (showFeedback: boolean) => ({
      userName: 'user-1',
      name: 'Test User',
      bio: null,
      avatar: null,
      isActive: true,
      portfolioPublic: true,
      openToWork: false,
      workModes: [],
      location: null,
      showEmail: false,
      showGithub: false,
      showLinkedin: false,
      showCertificates: false,
      showProjects: false,
      showFeedback,
      email: null,
      github: null,
      linkedin: null,
      skills: [],
      stacksTaken: [],
      certificates: [],
      feedbacksReceived: [
        {
          id: 'fb-1',
          comment: 'Comunicou bem os impedimentos.',
          project: { name: 'Projeto X' },
        },
      ],
    });

    it('busca só os textos publicados por quem recebeu e não ocultados', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithFeedback(true)
      );

      await getPublicPortfolio('user-1');

      const { select } = (prisma.user.findUnique as jest.Mock).mock.calls[0][0];
      expect(select.feedbacksReceived.where).toEqual({
        publishedByReceiver: true,
        hiddenByAdmin: false,
      });
    });

    it('não busca a autoria do feedback', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithFeedback(true)
      );

      await getPublicPortfolio('user-1');

      const { select } = (prisma.user.findUnique as jest.Mock).mock.calls[0][0];
      expect(select.feedbacksReceived.select).not.toHaveProperty('fromUser');
      expect(select.feedbacksReceived.select).not.toHaveProperty('anonymous');
    });

    it('devolve o feedback sempre sem autoria', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithFeedback(true)
      );

      const response = await getPublicPortfolio('user-1');

      expect(response.feedback).toEqual([
        {
          id: 'fb-1',
          comment: 'Comunicou bem os impedimentos.',
          projectName: 'Projeto X',
          givenBy: null,
        },
      ]);
    });

    it('não devolve feedback quando a pessoa desligou a exibição', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithFeedback(false)
      );

      const response = await getPublicPortfolio('user-1');

      expect(response.feedback).toBeUndefined();
      expect(response.corroborations).toBeUndefined();
      expect(mockGetCorroborations).not.toHaveBeenCalled();
    });

    it('devolve as corroborações da pessoa junto com os textos', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        ...userWithFeedback(true),
        id: 'id-1',
      });
      const corroborations = [
        { attribute: 'ENTREGA_O_COMBINADO', people: 5, projects: 3 },
      ];
      mockGetCorroborations.mockResolvedValue(corroborations);

      const response = await getPublicPortfolio('user-1');

      expect(mockGetCorroborations).toHaveBeenCalledWith('id-1');
      expect(response.corroborations).toEqual(corroborations);
    });

    it('não devolve nem os textos quando não há comportamento liberado', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithFeedback(true)
      );
      mockGetCorroborations.mockResolvedValue([]);

      const response = await getPublicPortfolio('user-1');

      expect(response.feedback).toBeUndefined();
      expect(response.corroborations).toBeUndefined();
    });

    it('ordena os textos pelo conteúdo, nunca pela data de envio', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        ...userWithFeedback(true),
        // Na ordem em que o banco devolveria, a de envio.
        feedbacksReceived: [
          {
            id: 'fb-1',
            comment: 'Revisou o código de todo mundo.',
            project: { name: 'Projeto X' },
          },
          {
            id: 'fb-2',
            comment: 'Avisou do atraso com antecedência.',
            project: { name: 'Projeto Y' },
          },
          {
            id: 'fb-3',
            comment: 'Entregou o combinado.',
            project: { name: 'Projeto X' },
          },
        ],
      });

      const response = await getPublicPortfolio('user-1');

      expect(response.feedback?.map(({ id }) => id)).toEqual([
        'fb-2',
        'fb-3',
        'fb-1',
      ]);
    });

    it('não devolve avaliação publicada sem texto', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        ...userWithFeedback(true),
        feedbacksReceived: [
          { id: 'fb-1', comment: null, project: { name: 'Projeto X' } },
        ],
      });

      const response = await getPublicPortfolio('user-1');

      expect(response.feedback).toEqual([]);
    });
  });

  describe('certificados', () => {
    const userWithCertificates = (dates: string[]) => ({
      userName: 'user-1',
      name: 'Test User',
      bio: null,
      avatar: null,
      isActive: true,
      portfolioPublic: true,
      openToWork: false,
      workModes: [],
      location: null,
      showEmail: false,
      showGithub: false,
      showLinkedin: false,
      showCertificates: true,
      showProjects: false,
      showFeedback: false,
      email: null,
      github: null,
      linkedin: null,
      skills: [],
      stacksTaken: [],
      // Na ordem em que o banco devolveria: a de cadastro, mais recente antes.
      certificates: dates.map((date, index) => ({
        id: `cert-${index + 1}`,
        title: `Certificado ${index + 1}`,
        issuer: 'Emissor',
        date,
        url: null,
        description: null,
      })),
      feedbacksReceived: [],
    });

    it('ordena pela data de conclusão, do mais recente para o mais antigo', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithCertificates(['03/2023', '11/2024', '01/2024', '12/2023'])
      );

      const response = await getPublicPortfolio('user-1');

      expect(response.certificates?.map(({ date }) => date)).toEqual([
        '11/2024',
        '01/2024',
        '12/2023',
        '03/2023',
      ]);
    });

    it('no mesmo mês, mantém o mais recente cadastrado primeiro', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithCertificates(['05/2024', '05/2024'])
      );

      const response = await getPublicPortfolio('user-1');

      const { select } = (prisma.user.findUnique as jest.Mock).mock.calls[0][0];
      expect(select.certificates.orderBy).toEqual({ createdAt: 'desc' });
      expect(response.certificates?.map(({ id }) => id)).toEqual([
        'cert-1',
        'cert-2',
      ]);
    });

    it('deixa no fim a data em formato inesperado ou com mês inválido', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithCertificates(['2024', '13/2024', '00/2024', '02/2022'])
      );

      const response = await getPublicPortfolio('user-1');

      expect(response.certificates?.map(({ date }) => date)).toEqual([
        '02/2022',
        '2024',
        '13/2024',
        '00/2024',
      ]);
    });
  });

  describe('título profissional (#1185)', () => {
    const userWithHeadline = (headline: string | null) => ({
      id: 'user-id-1',
      userName: 'user-1',
      name: 'Test User',
      bio: null,
      headline,
      avatar: null,
      isActive: true,
      portfolioPublic: true,
      openToWork: false,
      workModes: [],
      location: null,
      showEmail: false,
      showGithub: false,
      showLinkedin: false,
      showCertificates: false,
      showProjects: false,
      showFeedback: false,
      email: null,
      github: null,
      linkedin: null,
      skills: [],
      stacksTaken: [],
      certificates: [],
      feedbacksReceived: [],
    });

    it('busca o título e devolve quando está preenchido', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithHeadline('Desenvolvedora Frontend')
      );

      const response = await getPublicPortfolio('user-1');

      expect(
        (prisma.user.findUnique as jest.Mock).mock.calls[0][0].select.headline
      ).toBe(true);
      expect(response.headline).toBe('Desenvolvedora Frontend');
    });

    it('sem título, o campo não vem na resposta', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithHeadline(null)
      );

      const response = await getPublicPortfolio('user-1');

      expect(response).not.toHaveProperty('headline');
    });
  });
  describe('oportunidades profissionais (#1186)', () => {
    type Opportunities = {
      openToWork: boolean;
      workModes: string[];
      location: string | null;
    };
    const userWithOpportunities = (opportunities: Partial<Opportunities>) => ({
      id: 'user-id-1',
      userName: 'user-1',
      name: 'Test User',
      bio: null,
      headline: null,
      avatar: null,
      isActive: true,
      portfolioPublic: true,
      openToWork: false,
      workModes: [],
      location: null,
      ...opportunities,
      showEmail: false,
      showGithub: false,
      showLinkedin: false,
      showCertificates: false,
      showProjects: false,
      showFeedback: false,
      email: null,
      github: null,
      linkedin: null,
      skills: [],
      stacksTaken: [],
      certificates: [],
      feedbacksReceived: [],
    });

    it('busca os três campos', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithOpportunities({})
      );

      await getPublicPortfolio('user-1');

      const { select } = (prisma.user.findUnique as jest.Mock).mock.calls[0][0];
      expect(select).toMatchObject({
        openToWork: true,
        workModes: true,
        location: true,
      });
    });

    it('sem nada preenchido, nenhum campo vem na resposta', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithOpportunities({})
      );

      const response = await getPublicPortfolio('user-1');

      expect(response).not.toHaveProperty('openToWork');
      expect(response).not.toHaveProperty('workModes');
      expect(response).not.toHaveProperty('location');
    });

    it('com tudo preenchido, devolve os três campos', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithOpportunities({
          openToWork: true,
          workModes: ['REMOTO', 'HIBRIDO'],
          location: 'Brasil',
        })
      );

      const response = await getPublicPortfolio('user-1');

      expect(response.openToWork).toBe(true);
      expect(response.workModes).toEqual(['REMOTO', 'HIBRIDO']);
      expect(response.location).toBe('Brasil');
    });

    it('com a disponibilidade desligada, devolve o resto do que foi preenchido', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithOpportunities({
          openToWork: false,
          workModes: ['REMOTO'],
          location: 'Recife, PE',
        })
      );

      const response = await getPublicPortfolio('user-1');

      expect(response).not.toHaveProperty('openToWork');
      expect(response.workModes).toEqual(['REMOTO']);
      expect(response.location).toBe('Recife, PE');
    });
  });
  describe('tecnologias com o número de projetos (#1187)', () => {
    const skill = (id: string, name: string) => ({
      skill: { id, name, iconUrl: null },
    });
    const userWithSkills = (skills: ReturnType<typeof skill>[]) => ({
      id: 'user-id-1',
      userName: 'user-1',
      name: 'Test User',
      bio: null,
      headline: null,
      avatar: null,
      isActive: true,
      portfolioPublic: true,
      openToWork: false,
      workModes: [],
      location: null,
      showEmail: false,
      showGithub: false,
      showLinkedin: false,
      showCertificates: false,
      showProjects: false,
      showFeedback: false,
      email: null,
      github: null,
      linkedin: null,
      skills,
      stacksTaken: [],
      certificates: [],
      feedbacksReceived: [],
    });

    it('conta só projetos em andamento ou concluídos em que a pessoa assumiu stack', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithSkills([skill('react', 'React'), skill('node', 'Node.js')])
      );

      await getPublicPortfolio('user-1');

      expect(prisma.projectSkill.groupBy).toHaveBeenCalledTimes(1);
      expect(prisma.projectSkill.groupBy).toHaveBeenCalledWith({
        by: ['skillId', 'projectId'],
        where: {
          skillId: { in: ['react', 'node'] },
          project: {
            status: {
              in: [ProjectStatus.EM_ANDAMENTO, ProjectStatus.CONCLUIDO],
            },
            stacksTaken: { some: { userId: 'user-id-1' } },
          },
        },
      });
    });

    it('devolve o número de projetos de cada skill, contando cada projeto uma vez', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithSkills([skill('react', 'React'), skill('node', 'Node.js')])
      );
      prisma.projectSkill.groupBy.mockResolvedValue([
        { skillId: 'react', projectId: 'p1' },
        { skillId: 'react', projectId: 'p2' },
        { skillId: 'node', projectId: 'p1' },
      ]);

      const response = await getPublicPortfolio('user-1');

      expect(response.skills).toEqual([
        { id: 'react', name: 'React', iconUrl: null, projects: 2 },
        { id: 'node', name: 'Node.js', iconUrl: null, projects: 1 },
      ]);
    });

    it('skill sem projeto vem com zero', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithSkills([skill('figma', 'Figma')])
      );

      const response = await getPublicPortfolio('user-1');

      expect(response.skills).toEqual([
        { id: 'figma', name: 'Figma', iconUrl: null, projects: 0 },
      ]);
    });

    it('ordena por mais projetos e, no empate, pelo nome em português', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithSkills([
          skill('ts', 'TypeScript'),
          skill('css', 'CSS'),
          skill('angular', 'Ágil'),
          skill('react', 'React'),
          skill('figma', 'Figma'),
        ])
      );
      prisma.projectSkill.groupBy.mockResolvedValue([
        { skillId: 'react', projectId: 'p1' },
        { skillId: 'react', projectId: 'p2' },
        { skillId: 'ts', projectId: 'p1' },
        { skillId: 'css', projectId: 'p2' },
        { skillId: 'angular', projectId: 'p3' },
      ]);

      const response = await getPublicPortfolio('user-1');

      expect(response.skills.map((s) => [s.name, s.projects])).toEqual([
        ['React', 2],
        ['Ágil', 1],
        ['CSS', 1],
        ['TypeScript', 1],
        ['Figma', 0],
      ]);
    });

    it('sem skills cadastradas, não consulta os projetos', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithSkills([])
      );

      const response = await getPublicPortfolio('user-1');

      expect(prisma.projectSkill.groupBy).not.toHaveBeenCalled();
      expect(response.skills).toEqual([]);
    });
  });
});
