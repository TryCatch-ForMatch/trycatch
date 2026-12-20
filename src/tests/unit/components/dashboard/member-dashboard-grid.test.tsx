import { render, screen } from '@testing-library/react';

import { MemberDashboardGrid } from '@/components/Dashboard/MemberDashboard';

describe('MemberDashboardGrid (#1157)', () => {
  it('mostra a coluna principal e a lateral, com a lateral nomeada', () => {
    render(
      <MemberDashboardGrid
        main={<p>Meus Projetos</p>}
        aside={<p>Reconhecimentos</p>}
      />
    );

    expect(screen.getByText('Meus Projetos')).toBeInTheDocument();
    const aside = screen.getByRole('complementary', {
      name: 'Portfólio e reconhecimentos',
    });
    expect(aside).toHaveTextContent('Reconhecimentos');
    expect(screen.getByTestId('member-dashboard-grid')).toHaveClass(
      'lg:grid-cols-[minmax(0,5fr)_minmax(0,3fr)]'
    );
  });

  it('a coluna principal vem antes da lateral, para a ordem no celular', () => {
    render(
      <MemberDashboardGrid
        main={<p>Meus Projetos</p>}
        aside={<p>Reconhecimentos</p>}
      />
    );

    const main = screen.getByText('Meus Projetos');
    const aside = screen.getByText('Reconhecimentos');

    expect(
      main.compareDocumentPosition(aside) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it('sem lateral, não cria a coluna vazia', () => {
    render(<MemberDashboardGrid main={<p>Meus Projetos</p>} aside={null} />);

    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
    expect(screen.getByTestId('member-dashboard-grid')).toHaveTextContent(
      'Meus Projetos'
    );
  });
});
