import { render, screen, within } from '@testing-library/react';
import { PortfolioFeedbackSection } from '@/components/Portfolio/sections/PortfolioFeedbackSection';
import type {
  PortfolioCorroboration,
  PortfolioFeedback,
  PortfolioPublicResponse,
} from '@/types/portfolio.types';

const portfolio = ({
  feedback,
  corroborations,
}: {
  feedback?: PortfolioFeedback[];
  corroborations?: PortfolioCorroboration[];
} = {}): PortfolioPublicResponse => ({
  username: 'ada',
  name: 'Ada Lovelace',
  bio: null,
  avatar: null,
  skills: [],
  feedback,
  corroborations,
});

const text = (
  id: string,
  comment: string | null,
  projectName = 'Projeto X'
): PortfolioFeedback => ({ id, comment, projectName, givenBy: null });

const corroboration = (
  attribute: PortfolioCorroboration['attribute'],
  people: number,
  projects: number
): PortfolioCorroboration => ({ attribute, people, projects });

describe('PortfolioFeedbackSection', () => {
  it('não mostra nada quando a exibição de feedback está desligada', () => {
    const { container } = render(
      <PortfolioFeedbackSection data={portfolio()} />
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('não mostra nada sem comportamento confirmado, nem os textos', () => {
    const { container } = render(
      <PortfolioFeedbackSection
        data={portfolio({
          feedback: [text('fb-1', 'Feedback teste descritivo')],
          corroborations: [],
        })}
      />
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('explica que quem avaliou não é identificado', () => {
    render(
      <PortfolioFeedbackSection
        data={portfolio({
          corroborations: [corroboration('ENTREGA_O_COMBINADO', 3, 1)],
          feedback: [text('fb-1', 'Entregou.')],
        })}
      />
    );

    expect(
      screen.getByRole('heading', { level: 2, name: 'Feedback recebido' })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Avaliações de colegas de projeto. Quem avaliou não é identificado.'
      )
    ).toBeInTheDocument();
  });

  it('mostra cada comportamento com pessoas e projetos, na ordem do servidor', () => {
    render(
      <PortfolioFeedbackSection
        data={portfolio({
          corroborations: [
            corroboration('ENTREGA_O_COMBINADO', 5, 3),
            corroboration('APOIA_A_EQUIPE', 3, 1),
          ],
        })}
      />
    );

    const list = screen.getByRole('list');
    const [first, second] = within(list).getAllByRole('listitem');
    expect(first).toHaveTextContent('Entrega o que assume');
    expect(first).toHaveTextContent(
      'Cumpriu o que assumiu, no escopo e no prazo combinados'
    );
    expect(first).toHaveTextContent('5 pessoas · 3 projetos');
    expect(first).toHaveTextContent('Confirmado por 5 pessoas em 3 projetos.');
    expect(second).toHaveTextContent('Ajuda a equipe a avançar');
    expect(second).toHaveTextContent('3 pessoas · 1 projeto');
    expect(
      screen.getByRole('heading', {
        level: 3,
        name: 'O que as equipes reconhecem',
      })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'O que as equipes escreveram' })
    ).not.toBeInTheDocument();
  });

  it('mostra cada texto com o projeto, na ordem do servidor', () => {
    render(
      <PortfolioFeedbackSection
        data={portfolio({
          corroborations: [corroboration('ENTREGA_O_COMBINADO', 3, 1)],
          feedback: [
            text('fb-1', 'Avisou do atraso com antecedência.', 'Projeto Y'),
            text('fb-2', 'Entregou o combinado.', 'Projeto X'),
          ],
        })}
      />
    );

    const [, textList] = screen.getAllByRole('list');
    const items = within(textList).getAllByRole('listitem');
    expect(items.map((item) => item.textContent)).toEqual([
      '“Avisou do atraso com antecedência.”Projeto: Projeto Y',
      '“Entregou o combinado.”Projeto: Projeto X',
    ]);
    expect(
      screen.getByRole('heading', {
        level: 3,
        name: 'O que as equipes escreveram',
      })
    ).toBeInTheDocument();
  });

  it('mostra comportamentos e textos juntos, sem barra de progresso', () => {
    render(
      <PortfolioFeedbackSection
        data={portfolio({
          corroborations: [corroboration('ENTREGA_O_COMBINADO', 3, 2)],
          feedback: [text('fb-1', 'Entregou o combinado.')],
        })}
      />
    );

    expect(screen.getAllByRole('list')).toHaveLength(2);
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });
});
