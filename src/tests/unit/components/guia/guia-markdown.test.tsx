import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { GuiaMarkdown } from '@/components/Dashboard/Guia/GuiaMarkdown';

// O react-markdown só existe como módulo ESM, que o Jest do projeto não
// transforma. A conversão em si é responsabilidade da biblioteca; aqui só
// conferimos o que o componente entrega para ela.
const reactMarkdown = jest.fn();
jest.mock('react-markdown', () => ({
  __esModule: true,
  default: (props: { children: ReactNode }) => {
    reactMarkdown(props);
    return <div data-testid="markdown">{props.children}</div>;
  },
}));
jest.mock('remark-gfm', () => ({ __esModule: true, default: 'remark-gfm' }));

describe('GuiaMarkdown', () => {
  it('entrega o texto, o plugin de tabelas e os componentes do guia', () => {
    render(<GuiaMarkdown conteudo="# Guia" arquivo="exemplo.md" />);

    expect(screen.getByTestId('markdown')).toHaveTextContent('# Guia');
    expect(screen.getByRole('article')).toBeInTheDocument();

    const props = reactMarkdown.mock.calls[0][0];
    expect(props.remarkPlugins).toEqual(['remark-gfm']);
    expect(Object.keys(props.components)).toEqual(
      expect.arrayContaining(['h1', 'a', 'table', 'input'])
    );
  });
});
