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
  },
}));

const mockGetCorroborations = jest.fn();
jest.mock('@/lib/feedback-corroborations.service', () => ({
  getCorroborations: (...args: unknown[]) => mockGetCorroborations(...args),
}));

let ProjectStatus: typeof import('@prisma/client').ProjectStatus;
let prisma: { user: { findUnique: jest.Mock } };
let getPublicPortfolio: (username: string) => Promise<{
  projects?: Array<{
    projectId?: string;
    projectName: string;
    stacks: Array<{ stackName: string }>;
    status?: string;
    contribution?: {
      text?: string;
      skills?: Array<{ id: string; name: string }>;
    };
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
  skills?: Array<{
    id: string;
    name: string;
    iconUrl: string | null;
    projects: number;
  }>;
}>;
let skillsWithProjects: typeof import('@/lib/portfolio.service').skillsWithProjects;

beforeAll(async () => {
  ({ ProjectStatus } = await import('@prisma/client'));
  ({ prisma } = await import('@/lib/prisma'));
  ({ getPublicPortfolio, skillsWithProjects } =
    await import('@/lib/portfolio.service'));
});

describe('getPublicPortfolio', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetCorroborations.mockResolvedValue([]);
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
            stacksTaken: [],
            skills: [],
            completedAt: null,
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
            stacksTaken: [],
            skills: [],
            completedAt: new Date('2025-03-15T12:00:00.000Z'),
            status: ProjectStatus.CONCLUIDO,
          },
        },
      ],
      certificates: [],
      contributions: [],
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

  describe('datas do projeto (#1148)', () => {
    const userWithProject = (project: Record<string, unknown>) => ({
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
            name: 'Projeto',
            description: 'Descrição',
            github: null,
            siteUrl: null,
            stacksTaken: [],
            skills: [],
            ...project,
          },
        },
      ],
      certificates: [],
      contributions: [],
      feedbacksReceived: [],
    });

    it('projeto concluído traz a data de conclusão, nunca o prazo', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithProject({
          status: ProjectStatus.CONCLUIDO,
          deadline: new Date('2025-01-01T00:00:00.000Z'),
          stacksTaken: [],
          skills: [],
          completedAt: new Date('2025-03-15T12:00:00.000Z'),
        })
      );

      const response = await getPublicPortfolio('user-1');
      const [project] = response.projects!;

      expect(project).toHaveProperty('completedAt', '2025-03-15T12:00:00.000Z');
      expect(project).not.toHaveProperty('deadline');
      const { select } = (prisma.user.findUnique as jest.Mock).mock.calls[0][0];
      expect(select.stacksTaken.select.project.select).not.toHaveProperty(
        'deadline'
      );
    });

    it('projeto concluído sem data registrada vem sem data', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithProject({ status: ProjectStatus.CONCLUIDO, completedAt: null })
      );

      const [project] = (await getPublicPortfolio('user-1')).projects!;

      expect(project).not.toHaveProperty('completedAt');
    });

    it('traz o início da produção, a equipe e as tecnologias do projeto (#1188)', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithProject({
          status: ProjectStatus.EM_ANDAMENTO,
          completedAt: null,
          startedAt: new Date('2026-05-10T12:00:00.000Z'),
          // A pessoa com duas stacks conta uma vez.
          stacksTaken: [
            { userId: 'user-id-1' },
            { userId: 'user-id-1' },
            { userId: 'user-2' },
            { userId: 'user-3' },
          ],
          // Skill repetida no projeto aparece uma vez.
          skills: [
            { skill: { name: 'React' } },
            { skill: { name: 'Node.js' } },
            { skill: { name: 'React' } },
            { skill: { name: 'CSS' } },
          ],
        })
      );

      const [project] = (await getPublicPortfolio('user-1')).projects!;

      expect(project).toMatchObject({
        startedAt: '2026-05-10T12:00:00.000Z',
        teamSize: 3,
        skills: ['CSS', 'Node.js', 'React'],
      });
    });

    it('projeto sem início registrado vem sem startedAt (#1188)', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithProject({
          status: ProjectStatus.EM_ANDAMENTO,
          completedAt: null,
          startedAt: null,
          stacksTaken: [{ userId: 'user-id-1' }],
        })
      );

      const [project] = (await getPublicPortfolio('user-1')).projects!;

      expect(project).not.toHaveProperty('startedAt');
      expect(project).toMatchObject({ teamSize: 1, skills: [] });
    });

    it('busca só projetos em andamento ou concluídos, nunca em BUSCANDO', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithProject({ status: ProjectStatus.CONCLUIDO, completedAt: null })
      );

      await getPublicPortfolio('user-1');

      const { select } = (prisma.user.findUnique as jest.Mock).mock.calls[0][0];
      expect(select.stacksTaken.where).toEqual({
        project: { status: { in: ['EM_ANDAMENTO', 'CONCLUIDO'] } },
      });
    });

    it('projeto em andamento vem sem data', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithProject({
          status: ProjectStatus.EM_ANDAMENTO,
          completedAt: null,
        })
      );

      const [project] = (await getPublicPortfolio('user-1')).projects!;

      expect(project).not.toHaveProperty('completedAt');
      expect(project).not.toHaveProperty('deadline');
    });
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
            stacksTaken: [],
            skills: [],
            completedAt: null,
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
            stacksTaken: [],
            skills: [],
            completedAt: new Date('2025-03-15T12:00:00.000Z'),
            status: ProjectStatus.CONCLUIDO,
            github: 'https://github.com/time/concluido',
            siteUrl: 'https://concluido.vercel.app',
          },
        },
      ],
      certificates: [],
      contributions: [],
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
      contributions: [],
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
      contributions: [],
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
      contributions: [],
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
      contributions: [],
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
  describe('contribuição no projeto (#1189)', () => {
    const stackTaken = (projectId: string, name: string) => ({
      stackId: `stack-${projectId}`,
      stack: { name: 'Frontend' },
      project: {
        id: projectId,
        name,
        description: 'Descrição',
        deadline: new Date('2026-01-01'),
        stacksTaken: [],
        skills: [],
        completedAt: new Date('2026-02-10'),
        status: 'CONCLUIDO',
        github: null,
        siteUrl: null,
      },
    });
    const userWithContributions = (
      contributions: Array<{
        projectId: string;
        text: string | null;
        skills: Array<{ skill: { id: string; name: string } }>;
        /** Skills que o projeto tem hoje; por padrão, todas as marcadas. */
        projectSkillIds?: string[];
      }>
    ) => ({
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
      showProjects: true,
      showFeedback: false,
      email: null,
      github: null,
      linkedin: null,
      skills: [],
      stacksTaken: [stackTaken('p1', 'TryCatch'), stackTaken('p2', 'Outro')],
      certificates: [],
      contributions: contributions.map(({ projectSkillIds, ...c }) => ({
        ...c,
        project: {
          status: 'CONCLUIDO',
          skills: (projectSkillIds ?? c.skills.map((cs) => cs.skill.id)).map(
            (skillId) => ({ skillId })
          ),
        },
      })),
      feedbacksReceived: [],
    });

    it('põe o texto e as skills marcadas no cartão do projeto', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithContributions([
          {
            projectId: 'p1',
            text: 'Fiz o login.',
            skills: [
              { skill: { id: 'react', name: 'React' } },
              { skill: { id: 'css', name: 'CSS' } },
            ],
          },
        ])
      );

      const response = await getPublicPortfolio('user-1');
      const [p1, p2] = response.projects!;

      expect(p1.contribution).toEqual({
        text: 'Fiz o login.',
        skills: [
          { id: 'css', name: 'CSS' },
          { id: 'react', name: 'React' },
        ],
      });
      expect(p2).not.toHaveProperty('contribution');
    });

    it('só com skills, a contribuição vem sem texto', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithContributions([
          {
            projectId: 'p1',
            text: null,
            skills: [{ skill: { id: 'react', name: 'React' } }],
          },
        ])
      );

      const response = await getPublicPortfolio('user-1');

      expect(response.projects![0].contribution).toEqual({
        skills: [{ id: 'react', name: 'React' }],
      });
    });

    it('skill que saiu do projeto não aparece na contribuição', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(
        userWithContributions([
          {
            projectId: 'p1',
            text: 'Fiz o login.',
            skills: [
              { skill: { id: 'react', name: 'React' } },
              { skill: { id: 'css', name: 'CSS' } },
            ],
            projectSkillIds: ['react'],
          },
          {
            projectId: 'p2',
            text: null,
            skills: [{ skill: { id: 'vue', name: 'Vue' } }],
            projectSkillIds: [],
          },
        ])
      );

      const response = await getPublicPortfolio('user-1');
      const [p1, p2] = response.projects!;

      expect(p1.contribution).toEqual({
        text: 'Fiz o login.',
        skills: [{ id: 'react', name: 'React' }],
      });
      // Sem texto e sem skill que ainda esteja no projeto, não há o que mostrar.
      expect(p2).not.toHaveProperty('contribution');
    });

    it('com os projetos ocultos, a contribuição também não sai', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        ...userWithContributions([
          { projectId: 'p1', text: 'Fiz o login.', skills: [] },
        ]),
        showProjects: false,
      });

      const response = await getPublicPortfolio('user-1');

      expect(response.projects).toBeUndefined();
    });
  });

  describe('tecnologias com o número de projetos (#1187)', () => {
    type Skill = { id: string; name: string; iconUrl: string | null };
    const react: Skill = { id: 'react', name: 'React', iconUrl: null };
    const css = { id: 'css', name: 'CSS', iconUrl: null };
    const vue = { id: 'vue', name: 'Vue', iconUrl: 'vue.svg' };
    const angular = { id: 'angular', name: 'Angular', iconUrl: null };

    const contribution = (
      projectId: string,
      marked: Skill[],
      options: { status?: string; projectSkillIds?: string[] } = {}
    ) => ({
      projectId,
      skills: marked.map((skill) => ({ skill })),
      project: {
        status: (options.status ?? 'CONCLUIDO') as 'CONCLUIDO',
        skills: (options.projectSkillIds ?? marked.map((s) => s.id)).map(
          (skillId) => ({ skillId })
        ),
      },
    });

    it('conta em quantos projetos concluídos a pessoa marcou cada skill', () => {
      const result = skillsWithProjects(
        [{ skill: react }, { skill: css }],
        [contribution('p1', [react, css]), contribution('p2', [react])]
      );

      expect(result).toEqual([
        { ...react, projects: 2 },
        { ...css, projects: 1 },
      ]);
    });

    it('skill cadastrada sem marcação vem com 0', () => {
      const result = skillsWithProjects([{ skill: css }], []);

      expect(result).toEqual([{ ...css, projects: 0 }]);
    });

    it('skill só marcada, sem estar cadastrada, também aparece', () => {
      const result = skillsWithProjects([], [contribution('p1', [vue])]);

      expect(result).toEqual([{ ...vue, projects: 1 }]);
    });

    it('projeto que não está concluído não conta', () => {
      const result = skillsWithProjects(
        [{ skill: react }],
        [contribution('p1', [react], { status: 'EM_ANDAMENTO' })]
      );

      expect(result).toEqual([{ ...react, projects: 0 }]);
    });

    it('skill que saiu do projeto não conta', () => {
      const result = skillsWithProjects(
        [{ skill: react }],
        [contribution('p1', [react, vue], { projectSkillIds: ['css'] })]
      );

      // React cadastrada fica com 0; Vue, só marcada e fora do projeto, não entra.
      expect(result).toEqual([{ ...react, projects: 0 }]);
    });

    it('empate no número de projetos vai pelo nome (pt-BR)', () => {
      const result = skillsWithProjects(
        [{ skill: react }, { skill: angular }, { skill: css }],
        [contribution('p1', [react, angular])]
      );

      expect(result.map((s) => s.name)).toEqual(['Angular', 'React', 'CSS']);
    });

    it('o portfólio público devolve as skills com a contagem', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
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
        skills: [{ skill: css }],
        stacksTaken: [],
        certificates: [],
        contributions: [contribution('p1', [react, css])],
        feedbacksReceived: [],
      });

      const response = await getPublicPortfolio('user-1');

      // As contribuições vêm pela relação do próprio usuário: marcação de
      // outra pessoa nunca chega aqui. Mesmo com os projetos ocultos, a
      // contagem aparece, sem dizer quais são os projetos.
      expect(response.skills).toEqual([
        { ...css, projects: 1 },
        { ...react, projects: 1 },
      ]);
    });
  });
});
