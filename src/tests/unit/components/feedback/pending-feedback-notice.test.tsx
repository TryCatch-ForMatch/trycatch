import { render, screen } from '@testing-library/react';
import { PendingFeedbackNotice } from '@/components/Dashboard/Feedback/PendingFeedbackNotice';
import { FEEDBACK_NOTICES } from '@/constants/feedback';

const teammate = (id: string) => ({
  id,
  name: `Pessoa ${id}`,
  avatar: null,
  stacks: ['Front-end'],
});

describe('PendingFeedbackNotice', () => {
  it('não mostra nada sem pendência', () => {
    const { container } = render(<PendingFeedbackNotice projects={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('com um colega, usa o singular e mostra o prazo do projeto', () => {
    render(
      <PendingFeedbackNotice
        projects={[
          {
            windowClosesAt: new Date('2026-12-15T15:00:00.000Z'),
            pending: [teammate('ana')],
          },
        ]}
      />
    );

    expect(
      screen.getByRole('heading', {
        name: 'Você tem 1 colega para avaliar. O prazo termina em 15 de dezembro.',
      })
    ).toBeInTheDocument();
  });

  it('soma os colegas de todos os projetos e mostra o prazo mais próximo', () => {
    render(
      <PendingFeedbackNotice
        projects={[
          {
            windowClosesAt: new Date('2026-12-20T15:00:00.000Z'),
            pending: [teammate('ana'), teammate('bia')],
          },
          {
            windowClosesAt: new Date('2026-12-15T15:00:00.000Z'),
            pending: [teammate('caio')],
          },
        ]}
      />
    );

    expect(
      screen.getByRole('heading', {
        name: 'Você tem 3 colegas para avaliar. O primeiro prazo termina em 15 de dezembro.',
      })
    ).toBeInTheDocument();
  });

  it('mostra a data no horário de Brasília, não no do servidor', () => {
    render(
      <PendingFeedbackNotice
        projects={[
          {
            // 16/12 às 2h em UTC ainda é 15/12 às 23h em Brasília.
            windowClosesAt: new Date('2026-12-16T02:00:00.000Z'),
            pending: [teammate('ana')],
          },
        ]}
      />
    );

    expect(screen.getByRole('heading')).toHaveTextContent('15 de dezembro');
  });

  it('mostra o aviso obrigatório e leva à tela de feedbacks', () => {
    render(
      <PendingFeedbackNotice
        projects={[
          {
            windowClosesAt: new Date('2026-12-15T15:00:00.000Z'),
            pending: [teammate('ana')],
          },
        ]}
      />
    );

    expect(screen.getByText(FEEDBACK_NOTICES.window)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Avaliar a equipe' })
    ).toHaveAttribute('href', '/dashboard/feedbacks');
  });
});
