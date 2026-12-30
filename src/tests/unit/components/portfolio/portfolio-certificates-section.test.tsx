import { render, screen, within } from '@testing-library/react';
import { PortfolioCertificatesSection } from '@/components/Portfolio/sections/PortfolioCertificatesSection';
import { formatCertificateDate } from '@/lib/format-month-year';
import type {
  PortfolioCertificate,
  PortfolioPublicResponse,
} from '@/types/portfolio.types';

const portfolio = (
  certificates?: PortfolioCertificate[]
): PortfolioPublicResponse => ({
  username: 'ada',
  name: 'Ada Lovelace',
  bio: null,
  avatar: null,
  skills: [],
  certificates,
});

const certificate = (
  id: string,
  title: string,
  url: string | null,
  overrides: Partial<PortfolioCertificate> = {}
): PortfolioCertificate => ({
  id,
  title,
  issuer: 'Alura',
  date: '05/2024',
  url,
  description: null,
  ...overrides,
});

describe('PortfolioCertificatesSection', () => {
  it('não mostra nada sem certificados', () => {
    const { container } = render(
      <PortfolioCertificatesSection data={portfolio([])} />
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('dá a cada link o nome do certificado e avisa da nova aba', () => {
    render(
      <PortfolioCertificatesSection
        data={portfolio([
          certificate('c1', 'React Avançado', 'https://exemplo.com/react'),
          certificate('c2', 'AWS Cloud', 'https://exemplo.com/aws'),
        ])}
      />
    );

    expect(
      screen.getByRole('link', {
        name: 'Ver credencial do certificado React Avançado (abre em nova aba)',
      })
    ).toHaveAttribute('href', 'https://exemplo.com/react');
    expect(
      screen.getByRole('link', {
        name: 'Ver credencial do certificado AWS Cloud (abre em nova aba)',
      })
    ).toHaveAttribute('href', 'https://exemplo.com/aws');
  });

  it('não mostra link para certificado sem URL', () => {
    render(
      <PortfolioCertificatesSection
        data={portfolio([certificate('c1', 'React Avançado', null)])}
      />
    );

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('mostra o título da seção, o emissor com o mês de conclusão e a descrição (#1196)', () => {
    render(
      <PortfolioCertificatesSection
        data={portfolio([
          certificate('c1', 'React Avançado', null, {
            date: '02/2026',
            description: 'Hooks e performance',
          }),
        ])}
      />
    );

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Certificados e formação complementar',
      })
    ).toBeInTheDocument();
    const item = screen.getByRole('listitem');
    expect(
      within(item).getByRole('heading', { level: 3, name: 'React Avançado' })
    ).toBeInTheDocument();
    expect(
      within(item).getByText('Alura · Concluído em Fev/2026')
    ).toBeInTheDocument();
    expect(within(item).getByText('Hooks e performance')).toBeInTheDocument();
  });

  it('mantém a ordem do servidor', () => {
    render(
      <PortfolioCertificatesSection
        data={portfolio([
          certificate('c1', 'Mais recente', null, { date: '03/2026' }),
          certificate('c2', 'Mais antigo', null, { date: '01/2024' }),
        ])}
      />
    );

    expect(
      screen
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent)
    ).toEqual(['Mais recente', 'Mais antigo']);
  });

  it('sem descrição, não mostra parágrafo vazio', () => {
    render(
      <PortfolioCertificatesSection
        data={portfolio([certificate('c1', 'React Avançado', null)])}
      />
    );

    // Só a linha do emissor com a data.
    expect(
      within(screen.getByRole('listitem')).getAllByText(/./, { selector: 'p' })
    ).toHaveLength(1);
  });
});

describe('formatCertificateDate (#1196)', () => {
  it('troca o mês numérico pela abreviação', () => {
    expect(formatCertificateDate('02/2026')).toBe('Fev/2026');
    expect(formatCertificateDate('12/2024')).toBe('Dez/2024');
  });

  it('data em outro formato aparece como está', () => {
    expect(formatCertificateDate('2024')).toBe('2024');
    expect(formatCertificateDate('13/2024')).toBe('13/2024');
  });
});
