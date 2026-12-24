import { render, screen, within } from '@testing-library/react';
import { PortfolioCompetenciesSection } from '@/components/Portfolio/sections/PortfolioCompetenciesSection';
import type {
  PortfolioCorroboration,
  PortfolioPublicResponse,
} from '@/types/portfolio.types';

type Skill = PortfolioPublicResponse['skills'][number];

const portfolio = ({
  skills = [],
  corroborations,
}: {
  skills?: Skill[];
  corroborations?: PortfolioCorroboration[];
} = {}): PortfolioPublicResponse => ({
  username: 'ada',
  name: 'Ada Lovelace',
  bio: null,
  avatar: null,
  skills,
  corroborations,
});

const skill = (id: string, name: string, projects: number): Skill => ({
  id,
  name,
  iconUrl: null,
  projects,
});

const corroboration = (
  attribute: PortfolioCorroboration['attribute'],
  people: number,
  projects: number
): PortfolioCorroboration => ({ attribute, people, projects });

describe('PortfolioCompetenciesSection', () => {
  it('não mostra nada sem comportamento e sem tecnologia', () => {
    const { container } = render(
      <PortfolioCompetenciesSection data={portfolio({ corroborations: [] })} />
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('mostra as duas colunas com o título da seção', () => {
    render(
      <PortfolioCompetenciesSection
        data={portfolio({
          skills: [skill('s1', 'React', 2)],
          corroborations: [corroboration('ENTREGA_O_COMBINADO', 3, 2)],
        })}
      />
    );

    expect(
      screen.getByRole('heading', { level: 2, name: 'Competências' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 3,
        name: 'O que as equipes reconhecem',
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: 'Na prática' })
    ).toBeInTheDocument();
  });

  it('mostra cada comportamento com pessoas e projetos, na ordem do servidor', () => {
    render(
      <PortfolioCompetenciesSection
        data={portfolio({
          corroborations: [
            corroboration('ENTREGA_O_COMBINADO', 5, 3),
            corroboration('APOIA_A_EQUIPE', 3, 1),
          ],
        })}
      />
    );

    const list = screen.getByRole('list', {
      name: 'Comportamentos reconhecidos',
    });
    const [first, second] = within(list).getAllByRole('listitem');
    expect(first).toHaveTextContent('Entrega o que assume');
    expect(first).toHaveTextContent(
      'Cumpriu o que assumiu, no escopo e no prazo combinados'
    );
    expect(first).toHaveTextContent('5 pessoas · 3 projetos');
    expect(first).toHaveTextContent('Confirmado por 5 pessoas em 3 projetos.');
    expect(second).toHaveTextContent('Ajuda a equipe a avançar');
    expect(second).toHaveTextContent('3 pessoas · 1 projeto');
  });

  it('explica a avaliação por pares em texto visível, com o primeiro nome', () => {
    render(
      <PortfolioCompetenciesSection
        data={portfolio({
          corroborations: [corroboration('ENTREGA_O_COMBINADO', 3, 1)],
        })}
      />
    );

    expect(screen.getByText('Avaliação por pares')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Comportamentos confirmados por quem trabalhou com Ada nos projetos. Sem nota e sem identificar quem avaliou.'
      )
    ).toBeInTheDocument();
  });

  it('não usa barra nem selo de volume nos comportamentos', () => {
    render(
      <PortfolioCompetenciesSection
        data={portfolio({
          corroborations: [corroboration('ENTREGA_O_COMBINADO', 7, 4)],
        })}
      />
    );

    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    expect(screen.queryByText(/\d+×/)).not.toBeInTheDocument();
  });

  it('mostra as tecnologias com o número de projetos e, com 0, só o nome', () => {
    render(
      <PortfolioCompetenciesSection
        data={portfolio({
          skills: [
            skill('s1', 'React', 3),
            skill('s2', 'Node.js', 1),
            skill('s3', 'Figma', 0),
          ],
        })}
      />
    );

    const list = screen.getByRole('list', { name: 'Tecnologias' });
    const items = within(list).getAllByRole('listitem');
    expect(items.map((item) => item.textContent)).toEqual([
      'React· 3 projetos',
      'Node.js· 1 projeto',
      'Figma',
    ]);
  });

  it('sem comportamento, mostra só as tecnologias', () => {
    render(
      <PortfolioCompetenciesSection
        data={portfolio({ skills: [skill('s1', 'React', 0)] })}
      />
    );

    expect(
      screen.queryByRole('heading', { name: 'O que as equipes reconhecem' })
    ).not.toBeInTheDocument();
    expect(screen.queryByText('Avaliação por pares')).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: 'Na prática' })
    ).toBeInTheDocument();
  });

  it('sem tecnologia, mostra só os comportamentos', () => {
    render(
      <PortfolioCompetenciesSection
        data={portfolio({
          corroborations: [corroboration('ENTREGA_O_COMBINADO', 3, 1)],
        })}
      />
    );

    expect(
      screen.queryByRole('heading', { name: 'Na prática' })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 3,
        name: 'O que as equipes reconhecem',
      })
    ).toBeInTheDocument();
  });
});
