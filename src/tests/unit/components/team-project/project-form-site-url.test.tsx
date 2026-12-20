import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProjectForm } from '@/components/Dashboard/TeamProject/ProjectForm';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { WEB_URL_MESSAGE } from '@/lib/validations/web-url.schema';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));
jest.mock('@/hooks/useCurrentUser', () => ({
  useCurrentUser: () => ({ id: 'owner-1', name: 'Dona', role: 'USER' }),
}));
jest.mock('@/hooks/api/useProjects', () => ({
  useInvalidateProjects: () => jest.fn(),
}));
jest.mock('@/lib/axios/axiosTryCatch', () => ({
  apiTryCatch: { get: jest.fn(), put: jest.fn(), post: jest.fn() },
}));
jest.mock('sonner', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));
// Os seletores têm testes próprios; aqui o formulário vem preenchido pela edição.
jest.mock('@/components/shared/SkillSelector', () => ({
  SkillSelector: () => null,
}));
jest.mock('@/components/Dashboard/TeamProject/ProjectStackSelector', () => ({
  ProjectStackSelector: () => null,
}));

const project = {
  id: 'p1',
  name: 'Agenda Solidária',
  description: 'Agenda para ONGs do bairro',
  status: 'EM_ANDAMENTO',
  deadline: '2099-12-31T00:00:00.000Z',
  totalValue: 0,
  github: 'https://github.com/org/agenda',
  siteUrl: 'https://agenda.dev',
  owner: { id: 'owner-1', name: 'Dona', avatar: null },
  skills: [{ id: 's1', name: 'React', iconUrl: null }],
  stacks: [
    {
      id: 'ps1',
      stackId: 'st1',
      name: 'Frontend',
      percentage: 0,
      takenBy: null,
    },
  ],
};

async function openEditForm(overrides = {}) {
  (apiTryCatch.get as jest.Mock).mockResolvedValue({
    data: { ...project, ...overrides },
  });
  render(<ProjectForm editIdProp="p1" />);
  const field = screen.getByLabelText('Link do projeto publicado (opcional)');
  await waitFor(() =>
    expect(screen.getByLabelText('GitHub (opcional)')).toHaveValue(
      project.github
    )
  );
  return field;
}

describe('ProjectForm — link do projeto publicado (#1147)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('carrega o link cadastrado na edição e envia no PUT', async () => {
    (apiTryCatch.put as jest.Mock).mockResolvedValue({ data: {} });
    const field = await openEditForm();

    expect(field).toHaveValue('https://agenda.dev');

    await userEvent.clear(field);
    await userEvent.type(field, 'https://agenda.org');
    await userEvent.click(
      screen.getByRole('button', { name: 'Salvar Projeto' })
    );

    await waitFor(() =>
      expect(apiTryCatch.put).toHaveBeenCalledWith(
        '/team-project/p1',
        expect.objectContaining({ siteUrl: 'https://agenda.org' })
      )
    );
  });

  it('envia vazio para apagar o link', async () => {
    (apiTryCatch.put as jest.Mock).mockResolvedValue({ data: {} });
    const field = await openEditForm();

    await userEvent.clear(field);
    await userEvent.click(
      screen.getByRole('button', { name: 'Salvar Projeto' })
    );

    await waitFor(() =>
      expect(apiTryCatch.put).toHaveBeenCalledWith(
        '/team-project/p1',
        expect.objectContaining({ siteUrl: '' })
      )
    );
  });

  it('recusa link que não é http nem https, com a mesma mensagem da API', async () => {
    const field = await openEditForm({ siteUrl: null });

    expect(field).toHaveValue('');

    await userEvent.type(field, 'javascript:alert(1)');
    await userEvent.click(
      screen.getByRole('button', { name: 'Salvar Projeto' })
    );

    expect(await screen.findByText(WEB_URL_MESSAGE)).toBeInTheDocument();
    expect(field).toHaveAttribute('aria-invalid', 'true');
    expect(apiTryCatch.put).not.toHaveBeenCalled();
  });
});
