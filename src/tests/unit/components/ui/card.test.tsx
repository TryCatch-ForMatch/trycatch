import { render, screen } from '@testing-library/react';

import { CardContent } from '@/components/ui/card';

describe('CardContent (#1096)', () => {
  it('não cria rolagem interna: a página rola só pelo navegador', () => {
    render(<CardContent data-testid="conteudo">Texto</CardContent>);

    const content = screen.getByTestId('conteudo');

    expect(content).not.toHaveClass('overflow-y-auto');
    expect(content).not.toHaveClass('max-h-[calc(100vh-200px)]');
    expect(content).toHaveClass('px-6');
  });

  it('aceita rolagem interna quando a tela pede por className', () => {
    render(
      <CardContent data-testid="conteudo" className="max-h-96 overflow-y-auto">
        Texto
      </CardContent>
    );

    expect(screen.getByTestId('conteudo')).toHaveClass(
      'max-h-96',
      'overflow-y-auto'
    );
  });
});
