import { render, screen } from '@testing-library/react';
import { PortfolioCertificatesSection } from '@/components/Portfolio/sections/PortfolioCertificatesSection';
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
  url: string | null
): PortfolioCertificate => ({
  id,
  title,
  issuer: 'Alura',
  date: '05/2024',
  url,
  description: null,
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
        name: 'Ver certificado React Avançado (abre em nova aba)',
      })
    ).toHaveAttribute('href', 'https://exemplo.com/react');
    expect(
      screen.getByRole('link', {
        name: 'Ver certificado AWS Cloud (abre em nova aba)',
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
});
