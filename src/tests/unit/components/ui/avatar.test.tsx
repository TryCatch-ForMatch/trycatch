import { render, screen } from '@testing-library/react';
import { Avatar } from '@/components/ui/avatar';

describe('Avatar (#1211)', () => {
  it('sem foto, mostra as iniciais com o nome como texto alternativo', () => {
    render(<Avatar name="Luna Oliveira" src={null} />);

    const avatar = screen.getByRole('img', { name: 'Luna Oliveira' });
    expect(avatar).toHaveTextContent('LO');
  });

  it('trata texto vazio como sem foto', () => {
    render(<Avatar name="Luna" src="" />);

    expect(screen.getByRole('img', { name: 'Luna' })).toHaveTextContent('L');
  });

  it('com foto, mostra a imagem com o nome como texto alternativo', () => {
    render(<Avatar name="Luna Oliveira" src="https://exemplo.com/luna.png" />);

    const image = screen.getByRole('img', { name: 'Luna Oliveira' });
    expect(image.tagName).toBe('IMG');
    expect(screen.queryByText('LO')).not.toBeInTheDocument();
  });

  it('tem o tamanho xl, usado em Perfil', () => {
    render(<Avatar name="Luna Oliveira" src={null} size="xl" />);

    expect(screen.getByRole('img', { name: 'Luna Oliveira' })).toHaveClass(
      'w-24',
      'h-24'
    );
  });
});
