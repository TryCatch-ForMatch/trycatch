import { render, screen, within } from '@testing-library/react';
import { RecognitionsCard } from '@/components/Dashboard/MemberDashboard';
import { FEEDBACK_ATTRIBUTE_LABELS } from '@/constants/feedback';
import type { FeedbackSummary } from '@/lib/feedback-summary.service';

const summary = (
  overrides: Partial<FeedbackSummary> = {}
): FeedbackSummary => ({
  receivedCount: 6,
  receivedProjects: 2,
  givenCount: 7,
  givenProjects: 3,
  hasWaiting: false,
  closedProjects: 0,
  showFeedback: true,
  portfolioPublic: true,
  topCorroborations: [],
  ...overrides,
});

describe('RecognitionsCard (#1163)', () => {
  it('não mostra nada para quem nunca participou de projeto concluído', () => {
    const { container } = render(<RecognitionsCard summary={null} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('é uma região com título e descrição', () => {
    render(<RecognitionsCard summary={summary()} />);

    const card = screen.getByRole('region', { name: 'Reconhecimentos' });
    expect(card).toHaveAccessibleDescription(
      'O que as equipes destacam sobre você'
    );
    expect(
      within(card).getByRole('heading', { level: 2, name: 'Reconhecimentos' })
    ).toBeInTheDocument();
  });

  it('mostra os comportamentos com emoji, nome, significado oficial, pessoas e projetos', () => {
    render(
      <RecognitionsCard
        summary={summary({
          topCorroborations: [
            { attribute: 'ENCARA_STACK_NOVA', people: 5, projects: 3 },
            { attribute: 'RECEBE_REVISAO', people: 1, projects: 1 },
          ],
        })}
      />
    );

    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);

    const { emoji, label, description } =
      FEEDBACK_ATTRIBUTE_LABELS.ENCARA_STACK_NOVA;
    expect(items[0]).toHaveTextContent(`${emoji}${label}`);
    expect(items[0]).toHaveTextContent(`${description}.`);
    expect(items[0]).toHaveTextContent('5 pessoas · 3 projetos');
    expect(items[0]).toHaveTextContent(
      ': confirmado por 5 pessoas em 3 projetos.'
    );

    expect(items[1]).toHaveTextContent(
      FEEDBACK_ATTRIBUTE_LABELS.RECEBE_REVISAO.label
    );
    expect(items[1]).toHaveTextContent('1 pessoa · 1 projeto');
  });

  it('sem comportamento reconhecido, explica o que vai aparecer', () => {
    render(<RecognitionsCard summary={summary()} />);

    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(
      screen.getByText(
        'Os comportamentos que as suas equipes reconhecerem em você aparecem aqui.'
      )
    ).toBeInTheDocument();
  });

  it('leva a todos os feedbacks, na aba Recebidos', () => {
    render(<RecognitionsCard summary={summary()} />);

    expect(
      screen.getByRole('link', { name: 'Ver todos os feedbacks' })
    ).toHaveAttribute('href', '/dashboard/feedbacks?aba=recebidos');
  });

  it('antes da liberação, pede para avaliar a equipe', () => {
    render(<RecognitionsCard summary={summary({ hasWaiting: true })} />);

    expect(
      screen.getByText('Avalie a sua equipe para ver o que recebeu.')
    ).toBeInTheDocument();
  });

  it('com o prazo encerrado, explica como pedir a liberação', () => {
    render(<RecognitionsCard summary={summary({ closedProjects: 1 })} />);

    expect(
      screen.getByText(/Em um projeto, o prazo para avaliar a equipe terminou/)
    ).toHaveTextContent(
      'Para ver o que recebeu, peça a liberação pelo e-mail contato@trycatch.app.br, explicando o motivo.'
    );
    expect(
      screen.getByRole('link', { name: 'contato@trycatch.app.br' })
    ).toHaveAttribute('href', 'mailto:contato@trycatch.app.br');
  });

  it('com o prazo encerrado em mais de um projeto, diz quantos', () => {
    render(<RecognitionsCard summary={summary({ closedProjects: 2 })} />);

    expect(
      screen.getByText(/Em 2 projetos, o prazo para avaliar a equipe terminou/)
    ).toBeInTheDocument();
  });

  it('não mostra os avisos de liberação quando tudo foi liberado', () => {
    render(<RecognitionsCard summary={summary()} />);

    expect(screen.queryByText(/Avalie a sua equipe/)).not.toBeInTheDocument();
    expect(screen.queryByText(/o prazo/)).not.toBeInTheDocument();
  });

  it.each([
    [true, true, 'Seu feedback aparece no seu portfólio público.'],
    [false, true, 'Seu feedback não aparece no seu portfólio.'],
    [true, false, 'Seu portfólio está privado.'],
    [false, false, 'Seu portfólio está privado.'],
  ])(
    'showFeedback=%s e portfolioPublic=%s: "%s"',
    (showFeedback, portfolioPublic, text) => {
      render(
        <RecognitionsCard
          summary={summary({
            showFeedback,
            portfolioPublic,
            topCorroborations: [
              { attribute: 'ENTREGA_O_COMBINADO', people: 3, projects: 1 },
            ],
          })}
        />
      );

      expect(screen.getByText(new RegExp(text))).toBeInTheDocument();
      expect(
        screen.getByRole('link', { name: 'Configurar portfólio' })
      ).toHaveAttribute('href', '/dashboard/portfolio');
    }
  );

  it('sem comportamento liberado, explica quando o feedback vai ao portfólio', () => {
    render(<RecognitionsCard summary={summary()} />);

    expect(
      screen.getByText(
        /Seu feedback vai aparecer no seu portfólio público quando alguém reconhecer um comportamento seu em uma avaliação liberada\./
      )
    ).toBeInTheDocument();
  });

  it('nunca mostra nota, média ou barra', () => {
    render(
      <RecognitionsCard
        summary={summary({
          hasWaiting: true,
          topCorroborations: [
            { attribute: 'APOIA_A_EQUIPE', people: 2, projects: 2 },
          ],
        })}
      />
    );

    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    expect(screen.queryByRole('meter')).not.toBeInTheDocument();
    expect(screen.queryByText(/%|nota|média/i)).not.toBeInTheDocument();
  });
});
