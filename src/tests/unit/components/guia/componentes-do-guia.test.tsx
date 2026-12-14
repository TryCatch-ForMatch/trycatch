import type { ComponentType, ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { criarComponentesDoGuia } from '@/components/Dashboard/Guia/componentesDoGuia';

type Props = Record<string, unknown> & { children?: ReactNode };

const componentes = criarComponentesDoGuia('README.md');
const pegar = (tag: keyof typeof componentes) =>
  componentes[tag] as ComponentType<Props>;

describe('criarComponentesDoGuia', () => {
  it('estiliza títulos, parágrafos e destaques', () => {
    const H1 = pegar('h1');
    const H2 = pegar('h2');
    const H3 = pegar('h3');
    const P = pegar('p');
    const Strong = pegar('strong');
    const Code = pegar('code');
    render(
      <>
        <H1>Título</H1>
        <H2>Seção</H2>
        <H3>Subseção</H3>
        <P>
          Texto <Strong>forte</Strong> e <Code>codigo</Code>
        </P>
      </>
    );

    expect(
      screen.getByRole('heading', { level: 1, name: 'Título' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Seção' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: 'Subseção' })
    ).toBeInTheDocument();
    expect(screen.getByText('forte').tagName).toBe('STRONG');
    expect(screen.getByText('codigo').tagName).toBe('CODE');
  });

  it('dá aos títulos o mesmo id do GitHub, com sufixo quando se repetem', () => {
    const c = criarComponentesDoGuia('README.md');
    const H1 = c.h1 as ComponentType<Props>;
    const H2 = c.h2 as ComponentType<Props>;
    const H3 = c.h3 as ComponentType<Props>;
    render(
      <>
        <H1>Guia de Projetos</H1>
        <H2>
          Essencial ou <strong>Completo</strong>?
        </H2>
        <H3>Exemplo</H3>
        <H3>Exemplo</H3>
      </>
    );

    expect(screen.getByRole('heading', { level: 1 })).toHaveAttribute(
      'id',
      'guia-de-projetos'
    );
    expect(screen.getByRole('heading', { level: 2 })).toHaveAttribute(
      'id',
      'essencial-ou-completo'
    );
    const [primeiro, segundo] = screen.getAllByRole('heading', { level: 3 });
    expect(primeiro).toHaveAttribute('id', 'exemplo');
    expect(segundo).toHaveAttribute('id', 'exemplo-1');
  });

  it('mantém o número inicial da lista numerada, inclusive o zero', () => {
    const Ol = pegar('ol');
    const Li = pegar('li');
    render(
      <Ol start={0}>
        <Li>Ideia</Li>
      </Ol>
    );
    expect(screen.getByRole('list')).toHaveAttribute('start', '0');
  });

  it('mostra listas comuns com marcador e listas de tarefa sem', () => {
    const Ul = pegar('ul');
    const Ol = pegar('ol');
    const Li = pegar('li');
    render(
      <>
        <Ul>
          <Li>comum</Li>
        </Ul>
        <Ul className="contains-task-list">
          <Li>tarefa</Li>
        </Ul>
        <Ol>
          <Li>numerada</Li>
        </Ol>
      </>
    );

    const [comum, tarefa, numerada] = screen.getAllByRole('list');
    expect(comum).toHaveClass('list-disc');
    expect(tarefa).not.toHaveClass('list-disc');
    expect(numerada).toHaveClass('list-decimal');
  });

  it('mostra a caixa de seleção desabilitada e ignora outros inputs', () => {
    const Input = pegar('input');
    render(
      <>
        <Input type="checkbox" checked />
        <Input type="text" />
      </>
    );

    const caixa = screen.getByRole('checkbox');
    expect(caixa).toBeChecked();
    expect(caixa).toBeDisabled();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('mostra bloco de código com moldura e rolagem', () => {
    const Pre = pegar('pre');
    render(<Pre>## História</Pre>);

    const bloco = screen.getByText('## História');
    expect(bloco.tagName).toBe('PRE');
    expect(bloco).toHaveClass('overflow-x-auto', '[&>code]:bg-transparent');
  });

  it('estiliza tabela, citação e separador', () => {
    const Table = pegar('table');
    const Thead = pegar('thead');
    const Th = pegar('th');
    const Td = pegar('td');
    const Blockquote = pegar('blockquote');
    const Hr = pegar('hr');
    render(
      <>
        <Table>
          <Thead>
            <tr>
              <Th>Etapa</Th>
            </tr>
          </Thead>
          <tbody>
            <tr>
              <Td>Requisitos</Td>
            </tr>
          </tbody>
        </Table>
        <Blockquote>nota</Blockquote>
        <Hr />
      </>
    );

    expect(
      screen.getByRole('columnheader', { name: 'Etapa' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('cell', { name: 'Requisitos' })
    ).toBeInTheDocument();
    expect(screen.getByText('nota').tagName).toBe('BLOCKQUOTE');
    expect(screen.getByRole('separator')).toBeInTheDocument();
  });

  it('leva links internos para a rota do guia, na mesma aba', () => {
    const A = pegar('a');
    render(<A href="exemplo.md">Exemplos</A>);

    const link = screen.getByRole('link', { name: 'Exemplos' });
    expect(link).toHaveAttribute('href', '/dashboard/guide/exemplo');
    expect(link).not.toHaveAttribute('target');
  });

  it('abre links para fora do guia em nova aba', () => {
    const A = pegar('a');
    render(<A href="../../CONTRIBUTING.md">Guia de Contribuição</A>);

    const link = screen.getByRole('link', { name: 'Guia de Contribuição' });
    expect(link).toHaveAttribute(
      'href',
      'https://github.com/TryCatch-ForMatch/trycatch/blob/develop/CONTRIBUTING.md'
    );
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('trata link sem endereço como âncora vazia', () => {
    const A = pegar('a');
    render(<A>sem destino</A>);
    expect(screen.getByRole('link', { name: 'sem destino' })).toHaveAttribute(
      'href',
      '/dashboard/guide'
    );
  });
});
