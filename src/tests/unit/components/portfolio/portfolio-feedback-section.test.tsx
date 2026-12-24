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

const confirmed: PortfolioCorroboration[] = [
  { attribute: 'ENTREGA_O_COMBINADO', people: 3, projects: 1 },
];

describe('PortfolioFeedbackSection', () => {
  it('não mostra nada quando a exibição de feedback está desligada', () => {
    const { container } = render(
      <PortfolioFeedbackSection data={portfolio()} />
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('não mostra os textos sem comportamento confirmado', () => {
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

  it('não mostra nada com comportamento e sem texto publicado', () => {
    const { container } = render(
      <PortfolioFeedbackSection
        data={portfolio({
          corroborations: confirmed,
          feedback: [text('fb-1', null)],
        })}
      />
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('diz de onde vêm os textos, com o primeiro nome da pessoa', () => {
    render(
      <PortfolioFeedbackSection
        data={portfolio({
          corroborations: confirmed,
          feedback: [text('fb-1', 'Entregou.')],
        })}
      />
    );

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'O que as equipes escreveram',
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText('Escritos por quem trabalhou com Ada nos projetos.')
    ).toBeInTheDocument();
  });

  it('mostra cada texto com o projeto, na ordem do servidor, sem os comportamentos', () => {
    render(
      <PortfolioFeedbackSection
        data={portfolio({
          corroborations: confirmed,
          feedback: [
            text('fb-1', 'Avisou do atraso com antecedência.', 'Projeto Y'),
            text('fb-2', 'Entregou o combinado.', 'Projeto X'),
          ],
        })}
      />
    );

    const items = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(items.map((item) => item.textContent)).toEqual([
      '“Avisou do atraso com antecedência.”Projeto: Projeto Y',
      '“Entregou o combinado.”Projeto: Projeto X',
    ]);
    expect(screen.queryByText('Entrega o que assume')).not.toBeInTheDocument();
  });
});
