import { render, screen } from '@testing-library/react';
import HeroCta from '@/components/layout/Home/HeroCta';
import JoinUs from '@/components/layout/Home/JoinUs';

// Os dois botões da Home levam a "Como fazer parte", com o mesmo texto para
// quem está logado ou não.
describe('Botões da Home', () => {
  it('o botão do topo leva a Como fazer parte', () => {
    render(<HeroCta />);

    expect(
      screen.getByRole('link', { name: 'Como fazer parte' })
    ).toHaveAttribute('href', '/how-to-join');
  });

  it('o botão de Faça parte da nossa rede leva a Como fazer parte', () => {
    render(<JoinUs />);

    expect(
      screen.getByRole('link', { name: 'Como fazer parte' })
    ).toHaveAttribute('href', '/how-to-join');
  });
});
