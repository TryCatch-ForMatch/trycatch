import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CertificatesCard } from '@/app/(private)/dashboard/portfolio/CertificatesCard';
import { useCertificates } from '@/hooks/api/useCertificates';

jest.mock('@/hooks/api/useCertificates', () => ({
  useCertificates: jest.fn(),
}));

const mockedUseCertificates = useCertificates as jest.Mock;

const certificate = {
  id: 'c1',
  title: 'React Avançado',
  issuer: 'Alura',
  date: '01/2025',
  url: 'https://alura.com.br/certificado/c1',
  description: 'Hooks e performance',
};

function mockHook(overrides: Partial<ReturnType<typeof useCertificates>> = {}) {
  const value = {
    certificates: [],
    isLoading: false,
    isError: false,
    createCertificate: jest.fn().mockResolvedValue(true),
    updateCertificate: jest.fn().mockResolvedValue(true),
    deleteCertificate: jest.fn().mockResolvedValue(undefined),
    ...overrides,
  };
  mockedUseCertificates.mockReturnValue(value);
  return value;
}

describe('CertificatesCard', () => {
  it('não mostra lista nem aviso enquanto carrega', () => {
    mockHook({ isLoading: true });
    render(<CertificatesCard />);

    expect(
      screen.queryByText('Nenhum certificado cadastrado.')
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });

  it('mostra mensagem de erro quando a busca falha', () => {
    mockHook({ isError: true });
    render(<CertificatesCard />);

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Erro ao carregar certificados.'
    );
  });

  it('mostra aviso quando não há certificados', () => {
    mockHook();
    render(<CertificatesCard />);

    expect(
      screen.getByText('Nenhum certificado cadastrado.')
    ).toBeInTheDocument();
  });

  it('lista os certificados com link e descrição', () => {
    mockHook({ certificates: [certificate] });
    render(<CertificatesCard />);

    expect(screen.getByText('React Avançado')).toBeInTheDocument();
    expect(screen.getByText('Alura · 01/2025')).toBeInTheDocument();
    expect(screen.getByText('Hooks e performance')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Abrir certificado React Avançado' })
    ).toHaveAttribute('href', certificate.url);
  });

  it('remove o certificado depois da confirmação', async () => {
    const user = userEvent.setup();
    const { deleteCertificate } = mockHook({ certificates: [certificate] });
    render(<CertificatesCard />);

    await user.click(
      screen.getByRole('button', { name: 'Remover certificado React Avançado' })
    );
    await user.click(screen.getByRole('button', { name: 'Remover' }));

    expect(deleteCertificate).toHaveBeenCalledWith('c1');
  });

  it('não envia o formulário sem os campos obrigatórios', async () => {
    const user = userEvent.setup();
    const { createCertificate } = mockHook();
    render(<CertificatesCard />);

    await user.click(
      screen.getByRole('button', { name: 'Adicionar certificado' })
    );
    await user.click(screen.getByRole('button', { name: 'Adicionar' }));

    expect(await screen.findByText('Título obrigatório')).toBeInTheDocument();
    expect(screen.getByText('Emissor obrigatório')).toBeInTheDocument();
    expect(createCertificate).not.toHaveBeenCalled();
  });

  it('cria o certificado e fecha a modal', async () => {
    const user = userEvent.setup();
    const { createCertificate } = mockHook();
    render(<CertificatesCard />);

    await user.click(
      screen.getByRole('button', { name: 'Adicionar certificado' })
    );
    await user.type(screen.getByLabelText('Título'), 'React Avançado');
    await user.type(screen.getByLabelText('Emissor'), 'Alura');
    await user.type(
      screen.getByLabelText('Data de conclusão (mês e ano)'),
      '012025'
    );
    await user.click(screen.getByRole('button', { name: 'Adicionar' }));

    await waitFor(() =>
      expect(createCertificate).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'React Avançado',
          issuer: 'Alura',
          date: '01/2025',
        })
      )
    );
    await waitFor(() =>
      expect(screen.queryByText('Novo certificado')).not.toBeInTheDocument()
    );
  });

  it('abre a modal de edição com os campos preenchidos', async () => {
    const user = userEvent.setup();
    mockHook({ certificates: [certificate] });
    render(<CertificatesCard />);

    await user.click(
      screen.getByRole('button', { name: 'Editar certificado React Avançado' })
    );

    expect(screen.getByText('Editar certificado')).toBeInTheDocument();
    expect(screen.getByLabelText('Título')).toHaveValue('React Avançado');
    expect(screen.getByLabelText('Emissor')).toHaveValue('Alura');
    expect(screen.getByLabelText('Link do certificado (opcional)')).toHaveValue(
      certificate.url
    );
    expect(screen.getByLabelText('Descrição (opcional)')).toHaveValue(
      'Hooks e performance'
    );
    expect(screen.getByLabelText('Data de conclusão (mês e ano)')).toHaveValue(
      '01/2025'
    );
    expect(screen.getByRole('button', { name: 'Salvar' })).toBeInTheDocument();
  });

  it('salva a edição pelo id do certificado e fecha a modal', async () => {
    const user = userEvent.setup();
    const { updateCertificate, createCertificate } = mockHook({
      certificates: [certificate],
    });
    render(<CertificatesCard />);

    await user.click(
      screen.getByRole('button', { name: 'Editar certificado React Avançado' })
    );
    const title = screen.getByLabelText('Título');
    await user.clear(title);
    await user.type(title, 'React Avançado 2');
    await user.clear(screen.getByLabelText('Link do certificado (opcional)'));
    await user.click(screen.getByRole('button', { name: 'Salvar' }));

    await waitFor(() =>
      expect(updateCertificate).toHaveBeenCalledWith(
        'c1',
        expect.objectContaining({
          title: 'React Avançado 2',
          issuer: 'Alura',
          date: '01/2025',
          url: '',
        })
      )
    );
    expect(createCertificate).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(screen.queryByText('Editar certificado')).not.toBeInTheDocument()
    );
  });

  it('depois de editar, "Adicionar certificado" abre a modal vazia', async () => {
    const user = userEvent.setup();
    mockHook({ certificates: [certificate] });
    render(<CertificatesCard />);

    await user.click(
      screen.getByRole('button', { name: 'Editar certificado React Avançado' })
    );
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    await user.click(
      screen.getByRole('button', { name: 'Adicionar certificado' })
    );

    expect(screen.getByText('Novo certificado')).toBeInTheDocument();
    expect(screen.getByLabelText('Título')).toHaveValue('');
  });

  it('formata a data enquanto digita e aceita só números', async () => {
    const user = userEvent.setup();
    mockHook();
    render(<CertificatesCard />);

    await user.click(
      screen.getByRole('button', { name: 'Adicionar certificado' })
    );
    const date = screen.getByLabelText('Data de conclusão (mês e ano)');
    await user.type(date, '0a3/20251');

    expect(date).toHaveValue('03/2025');
  });

  it('recusa mês inválido e data no futuro', async () => {
    const user = userEvent.setup();
    const { createCertificate } = mockHook();
    render(<CertificatesCard />);

    await user.click(
      screen.getByRole('button', { name: 'Adicionar certificado' })
    );
    await user.type(screen.getByLabelText('Título'), 'React');
    await user.type(screen.getByLabelText('Emissor'), 'Alura');
    const date = screen.getByLabelText('Data de conclusão (mês e ano)');
    await user.type(date, '132024');
    await user.click(screen.getByRole('button', { name: 'Adicionar' }));

    expect(
      await screen.findByText('Use o formato MM/AAAA, por exemplo 03/2025')
    ).toBeInTheDocument();

    await user.clear(date);
    await user.type(date, `01${new Date().getFullYear() + 1}`);
    await user.click(screen.getByRole('button', { name: 'Adicionar' }));

    expect(
      await screen.findByText('A data de conclusão não pode ser no futuro')
    ).toBeInTheDocument();
    expect(createCertificate).not.toHaveBeenCalled();
  });
});
